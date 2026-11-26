import { readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { tryCatch } from '@repo/utils'
import { glob, runCommand } from '@repo/utils/node'
import { isFunction } from 'remeda'
import { createSystemdUnitNames } from '#priv-helper/data-sources/systemd/helper/service-names.js'
import {
  APP_BUILD_BINARIES,
  BIN,
  TENANT_FS_BINARIES,
} from '#priv-helper/library/constant/bin.js'
import { DISK_SPACE_PER_TENANT_MB } from '#priv-helper/library/constant/host.js'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import type { FileSystemEntry } from '#priv-helper/library/constant/paths/types.js'
import {
  AGENT_GROUP_NAME,
  AGENT_USER_NAME,
  BUILD_GROUP_NAME,
  BUILD_USER_NAME,
  createTenantUserName,
} from '#priv-helper/library/constant/user.js'
import type { SystemCheck } from '#priv-helper/library/entites/systemcheck/system-check.js'
import { checkFileSystemEntry } from '#priv-helper/library/helper/create-filesystem-entry.js'
import {
  getGid,
  getLinuxUserInformation,
  getUid,
} from '#priv-helper/library/helper/linux/commands.js'
import {
  getDiskSpace,
  getInodeSpace,
} from '#priv-helper/library/helper/linux/disk.js'
import { Service } from '../service.js'
import type { SystemCheckOutput } from './dto/output.js'
import { getMemoryInfo, getMissingExecutables } from './helper/host.js'
import {
  getNodeVersion,
  getNpmVersion,
  parseNodeMajorVersion,
} from './helper/node.js'

export class SystemCheckService extends Service {
  public async run(): Promise<SystemCheckOutput> {
    const timeStart = performance.now()

    const identityChecks = await this.checkAgentIdentity()
    const permissionChecks = await this.checkPermissons()
    const hostChecks = await this.checkHost()
    const backupChecks = await this.checkBackups()
    const tenantChecks = await this.checkTenants()
    const caddyCheck = await this.checkCaddy()

    const timeEnd = performance.now()

    const checks: SystemCheck[] = [
      ...identityChecks,
      ...permissionChecks,
      ...hostChecks,
      ...backupChecks,
      ...tenantChecks,
      ...caddyCheck,
    ]

    const durationMs = timeEnd - timeStart

    let overallStatus: SystemCheckOutput['overallStatus'] = 'healthy'

    if (checks.some((c) => c.statusCategory === 'error')) {
      overallStatus = 'unhealthy'
    } else if (checks.some((c) => c.statusCategory === 'fail')) {
      overallStatus = 'unhealthy'
    } else if (checks.some((c) => c.statusCategory === 'warning')) {
      overallStatus = 'degraded'
    }

    return {
      checks,
      durationMs: Math.round(durationMs),
      overallStatus,
      summary: {
        errors: checks.filter((c) => c.statusCategory === 'error').length,
        failed: checks.filter((c) => c.statusCategory === 'fail').length,
        high: checks.filter((c) => c.severity === 'high').length,
        info: checks.filter((c) => c.severity === 'info').length,
        low: checks.filter((c) => c.severity === 'low').length,
        notApplicable: checks.filter(
          (c) => c.statusCategory === 'not_applicable'
        ).length,
        passed: checks.filter((c) => c.statusCategory === 'pass').length,
        total: checks.length,
        warnings: checks.filter((c) => c.statusCategory === 'warning').length,
      },
      version: '1',
    }
  }

  private async checkPermissons(): Promise<SystemCheck[]> {
    const checks: SystemCheck[] = []

    const checkPermissions = async (name: string, entry: FileSystemEntry) => {
      const checkResult = await checkFileSystemEntry(entry)

      if (!checkResult.exists) {
        return
      }

      checks.push({
        category: 'permission',
        entryType: entry.type,
        message: checkResult.hasCorrectPermissions
          ? `The ${name} has the correct permissions.`
          : `The ${name} does not have the correct permissions.`,
        path: entry.path,
        severity: checkResult.hasCorrectPermissions ? 'info' : 'low',
        statusCategory: checkResult.hasCorrectPermissions ? 'pass' : 'fail',
        type: 'permission.mode',
      })

      checks.push({
        category: 'permission',
        entryType: entry.type,
        message: checkResult.hasCorrectOwnership
          ? `The ${name} has the correct ownership.`
          : `The ${name} does not have the correct ownership.`,
        path: entry.path,
        severity: checkResult.hasCorrectOwnership ? 'info' : 'low',
        statusCategory: checkResult.hasCorrectOwnership ? 'pass' : 'fail',
        type: 'permission.ownership',
      })
    }

    for (const [cat, catEntries] of Object.entries(FILE_SYSTEM_ENTRIES)) {
      for (const [key, entry] of Object.entries(catEntries)) {
        if (!isFunction(entry)) {
          await checkPermissions(key, entry)
        }
      }
    }

    const tenants = await this.ctx.store.tenants.getAll()

    for (const tenant of tenants) {
      await checkPermissions(
        `tenant_${tenant.id}`,
        FILE_SYSTEM_ENTRIES.tenants.tenantDir(tenant.id)
      )
      await checkPermissions(
        `tenant_app_${tenant.id}`,
        FILE_SYSTEM_ENTRIES.tenants.tenantAppDir(tenant.id)
      )
      await checkPermissions(
        `tenant_backups_${tenant.id}`,
        FILE_SYSTEM_ENTRIES.tenants.tenantBackupsDir(tenant.id)
      )
    }

    const backups = await this.ctx.store.backups.getAll()

    for (const backup of backups) {
      const tenantEntry = FILE_SYSTEM_ENTRIES.tenants.tenantBackupFile(
        backup.tenantId,
        backup.id
      )
      await checkPermissions(`backup_${backup.id}`, tenantEntry)
    }

    // check version dir
    const versions = await glob(
      FILE_SYSTEM_ENTRIES.agentInstallation.appInstallationDir('*').path
    )

    for (const versionPath of versions) {
      const entry =
        FILE_SYSTEM_ENTRIES.agentInstallation.appInstallationDir(versionPath)
      await checkPermissions(`version_${versionPath}`, entry)
    }

    return checks
  }

  private async checkAgentIdentity(): Promise<SystemCheck[]> {
    const checks: SystemCheck[] = []

    const agentId = await getUid(AGENT_USER_NAME)
    const agentGroupId = await getGid(AGENT_GROUP_NAME)
    const buildUserId = await getUid(BUILD_USER_NAME)
    const buildGroupId = await getGid(BUILD_GROUP_NAME)

    const hasBuildIdentity = buildUserId !== null && buildGroupId !== null

    checks.push({
      category: 'identity',
      message: hasBuildIdentity
        ? `The build user exists with UID ${buildUserId}.`
        : 'The build user or its group does not exist. App versions cannot be installed.',
      severity: hasBuildIdentity ? 'info' : 'high',
      statusCategory: hasBuildIdentity ? 'pass' : 'fail',
      type: 'identity.build-user',
    })

    checks.push({
      category: 'identity',
      message:
        agentId !== null
          ? `The agent user exists with UID ${agentId}.`
          : 'The agent user does not exist.',
      severity: agentId !== null ? 'info' : 'high',
      statusCategory: agentId !== null ? 'pass' : 'error',
      type: 'identity.agent-user',
    })

    checks.push({
      category: 'identity',
      message:
        agentGroupId !== null
          ? `The agent group exists with GID ${agentGroupId}.`
          : 'The agent group does not exist.',
      severity: agentGroupId !== null ? 'info' : 'high',
      statusCategory: agentGroupId !== null ? 'pass' : 'error',
      type: 'identity.agent-group',
    })

    if (agentId !== null) {
      const agentUser = await getLinuxUserInformation(AGENT_USER_NAME)

      if (agentUser) {
        checks.push({
          category: 'identity',
          message: agentUser.hasLoginShell
            ? 'The agent user has a login shell.'
            : 'The agent user does not have a login shell.',
          severity: agentUser.hasLoginShell ? 'high' : 'info',
          statusCategory: agentUser.hasLoginShell ? 'fail' : 'pass',
          type: 'identity.agent-no-login-shell',
        })

        checks.push({
          category: 'identity',
          message: agentUser.hasHomeDirectory
            ? 'The agent user has a home directory.'
            : 'The agent user does not have a home directory.',
          severity: agentUser.hasHomeDirectory ? 'high' : 'info',
          statusCategory: agentUser.hasHomeDirectory ? 'fail' : 'pass',
          type: 'identity.agent-no-home-directory',
        })
      } else {
        checks.push({
          category: 'identity',
          message: 'The agent user information could not be retrieved.',
          severity: 'high',
          statusCategory: 'error',
          type: 'identity.agent-no-login-shell',
        })

        checks.push({
          category: 'identity',
          message: 'The agent user information could not be retrieved.',
          severity: 'high',
          statusCategory: 'error',
          type: 'identity.agent-no-home-directory',
        })
      }
    }

    return checks
  }

  private async checkHost(): Promise<SystemCheck[]> {
    const checks: SystemCheck[] = []
    const nodeVersion = await tryCatch(async () => getNodeVersion())

    if (nodeVersion.error) {
      checks.push({
        category: 'host',
        message: `Failed to retrieve Node.js version: ${nodeVersion.error.message}`,
        severity: 'high',
        statusCategory: 'error',
        type: 'host.node-version',
      })
    } else {
      const nodeMajorVersion = parseNodeMajorVersion(nodeVersion.value)
      const isNodeVersionSupported =
        nodeMajorVersion !== null && nodeMajorVersion >= 26

      checks.push({
        category: 'host',
        message: isNodeVersionSupported
          ? `The Node.js version ${nodeVersion.value} is supported.`
          : `The Node.js version ${nodeVersion.value} is not supported. Please upgrade to Node.js 26 or higher.`,
        severity: isNodeVersionSupported ? 'info' : 'high',
        statusCategory: isNodeVersionSupported ? 'pass' : 'fail',
        type: 'host.node-version',
      })
    }

    const npmVersion = await tryCatch(async () => getNpmVersion())
    const npmAvailable =
      npmVersion.error === null && npmVersion.value.length > 0

    checks.push({
      category: 'host',
      message: npmAvailable
        ? `The npm version ${npmVersion.value} is available.`
        : 'npm is not available on the host system.',
      severity: npmAvailable ? 'info' : 'high',
      statusCategory: npmAvailable ? 'pass' : 'fail',
      type: 'host.npm-installed',
    })

    const missingTenantFsTools = await getMissingExecutables(TENANT_FS_BINARIES)

    checks.push({
      category: 'host',
      message:
        missingTenantFsTools.length === 0
          ? 'All tools required for unprivileged tenant file access are available.'
          : `Tools required for unprivileged tenant file access are missing: ${missingTenantFsTools.join(', ')}. Backups cannot be created or restored (setpriv is part of util-linux).`,
      severity: missingTenantFsTools.length === 0 ? 'info' : 'high',
      statusCategory: missingTenantFsTools.length === 0 ? 'pass' : 'fail',
      type: 'host.tenant-fs-tools',
    })

    const missingBuildTools = await getMissingExecutables(APP_BUILD_BINARIES)

    checks.push({
      category: 'host',
      message:
        missingBuildTools.length === 0
          ? 'All tools required for the sandboxed app build are available.'
          : `Tools required for the sandboxed app build are missing: ${missingBuildTools.join(', ')}. App versions cannot be installed.`,
      severity: missingBuildTools.length === 0 ? 'info' : 'high',
      statusCategory: missingBuildTools.length === 0 ? 'pass' : 'fail',
      type: 'host.app-build-tools',
    })

    const memoryInfo = await tryCatch(async () => getMemoryInfo())

    if (memoryInfo.error) {
      checks.push({
        category: 'host',
        message: `Failed to retrieve memory information: ${memoryInfo.error.message}`,
        severity: 'high',
        statusCategory: 'error',
        type: 'host.memory-availability',
      })
    } else {
      const FREE_MEMORY_THRESHOLD_BYTES = 1000 * 1024 * 1024 // 1000 MB
      const isMemorySufficient =
        memoryInfo.value.freeBytes >= FREE_MEMORY_THRESHOLD_BYTES

      checks.push({
        category: 'host',
        message: isMemorySufficient
          ? `The system has sufficient free memory: ${(memoryInfo.value.freeBytes / (1024 * 1024)).toFixed(2)} MB.`
          : `The system has insufficient free memory: ${(memoryInfo.value.freeBytes / (1024 * 1024)).toFixed(2)} MB. Please ensure at least ${FREE_MEMORY_THRESHOLD_BYTES / (1024 * 1024)} MB of free memory is available.`,
        severity: isMemorySufficient ? 'info' : 'high',
        statusCategory: isMemorySufficient ? 'pass' : 'fail',
        type: 'host.memory-availability',
      })
    }

    const tenants = await this.ctx.store.tenants.getAll()
    const settings = await this.ctx.store.settings.get()

    const diskSpace = await tryCatch(async () =>
      getDiskSpace(FILE_SYSTEM_ENTRIES.base.rootDir.path)
    )

    if (diskSpace.error) {
      checks.push({
        category: 'host',
        message: `Failed to retrieve disk space information: ${diskSpace.error.message}`,
        severity: 'high',
        statusCategory: 'error',
        type: 'host.disk-space',
      })
    } else {
      const tenantSpaceThresholdBytes =
        tenants.length * DISK_SPACE_PER_TENANT_MB * 1024 * 1024
      const backupSpaceThresholdBytes =
        tenants.length *
        settings.tenantBackup_maxBackupDays *
        DISK_SPACE_PER_TENANT_MB *
        1024 *
        1024
      const agentSpaceThresholdBytes = 2000 * 1024 * 1024 // 2000 MB for agent and other files

      const totalRequiredSpace =
        tenantSpaceThresholdBytes +
        backupSpaceThresholdBytes +
        agentSpaceThresholdBytes

      const isDiskSpaceSufficient =
        diskSpace.value.totalBytes >= totalRequiredSpace

      const requiredSpaceMB =
        (totalRequiredSpace - diskSpace.value.freeBytes) / (1024 * 1024)

      const formatNumber = (num: number): string => {
        return new Intl.NumberFormat('de-DE', {
          maximumFractionDigits: 2,
        }).format(Math.round(num))
      }

      checks.push({
        category: 'host',
        message: isDiskSpaceSufficient
          ? `The system has sufficient free disk space: ${formatNumber(diskSpace.value.freeBytes / (1024 * 1024))} MB.`
          : `The system has insufficient free disk space: ${formatNumber(diskSpace.value.freeBytes / (1024 * 1024))} MB. Please ensure at least ${formatNumber(requiredSpaceMB)} MB of free disk space is available.`,
        severity: isDiskSpaceSufficient ? 'info' : 'high',
        statusCategory: isDiskSpaceSufficient ? 'pass' : 'fail',
        type: 'host.disk-space',
      })
    }

    const INODE_SPACE_PER_TENANT_THRESHOLD = 10_000
    const inodeSpace = await tryCatch(async () =>
      getInodeSpace(FILE_SYSTEM_ENTRIES.base.rootDir.path)
    )

    if (inodeSpace.error) {
      checks.push({
        category: 'host',
        message: `Failed to retrieve inode information: ${inodeSpace.error.message}`,
        severity: 'high',
        statusCategory: 'error',
        type: 'host.inode-space',
      })
    } else {
      const isInodeSpaceSufficient =
        inodeSpace.value.freeInodes >=
        tenants.length * INODE_SPACE_PER_TENANT_THRESHOLD

      checks.push({
        category: 'host',
        message: isInodeSpaceSufficient
          ? `The system has sufficient free inodes: ${inodeSpace.value.freeInodes.toLocaleString()} available.`
          : `The system has insufficient free inodes: ${inodeSpace.value.freeInodes.toLocaleString()}. Please ensure at least ${INODE_SPACE_PER_TENANT_THRESHOLD.toLocaleString()} free inodes per tenant are available.`,
        severity: isInodeSpaceSufficient ? 'info' : 'high',
        statusCategory: isInodeSpaceSufficient ? 'pass' : 'fail',
        type: 'host.inode-space',
      })
    }

    return checks
  }

  private async checkBackups(): Promise<SystemCheck[]> {
    const checks: SystemCheck[] = []

    const backups = await this.ctx.store.backups.getAll()

    // only look into the root/agent-owned backups dirs, never into the tenant-controlled app dir
    const backupFiles = await tryCatch(() =>
      glob(
        join(
          FILE_SYSTEM_ENTRIES.tenants.tenantsDir.path,
          '*',
          'backups',
          '*',
          'backup.age'
        )
      )
    )

    if (backupFiles.error) {
      checks.push({
        category: 'backup',
        message: `Failed to retrieve backup files: ${backupFiles.error.message}`,
        severity: 'high',
        statusCategory: 'error',
        type: 'backup.registry-matches-files',
      })
    } else {
      const backupFileCounter = backupFiles.value.length

      const isBackupCountSufficient = backupFileCounter >= backups.length

      checks.push({
        category: 'backup',
        message: isBackupCountSufficient
          ? `The number of backup files (${backupFileCounter}) matches the number of registered backups (${backups.length}).`
          : `The number of backup files (${backupFileCounter}) does not match the number of registered backups (${backups.length}).`,
        severity: isBackupCountSufficient ? 'info' : 'high',
        statusCategory: isBackupCountSufficient ? 'pass' : 'fail',
        type: 'backup.registry-matches-files',
      })
    }

    return checks
  }

  private async checkTenants(): Promise<SystemCheck[]> {
    const checks: SystemCheck[] = []

    const tenants = await this.ctx.store.tenants.getAll()

    for (const tenant of tenants) {
      const tenantUserName = createTenantUserName(tenant.id)
      const userId = await getUid(tenantUserName)
      const groupId = await getGid(tenantUserName)
      const tenantDir = FILE_SYSTEM_ENTRIES.tenants.tenantAppDir(tenant.id)
      const tenantDirStat = await tryCatch(() => stat(tenantDir.path))
      const serviceStatus = await this.ctx.processManager.getStatus(tenant.id)
      const serviceUnitNames = createSystemdUnitNames(tenant.id)

      const serviceValid =
        serviceStatus.systemd !== null &&
        serviceStatus.observedState !== 'unknown'
      const expectedState =
        tenant.desiredState === 'running' ? 'running' : 'stopped'
      const statusMatchesDesired = serviceStatus.observedState === expectedState

      const diskSpaceCheck = await tryCatch(() =>
        getDiskSpace(FILE_SYSTEM_ENTRIES.tenants.tenantAppDir(tenant.id).path)
      )

      const isDiskSpaceSufficient =
        diskSpaceCheck.error === null &&
        diskSpaceCheck.value.freeBytes >= DISK_SPACE_PER_TENANT_MB * 1024 * 1024

      checks.push({
        category: 'tenant',
        message:
          userId !== null
            ? `The tenant user ${tenantUserName} exists with UID ${userId}.`
            : `The tenant user ${tenantUserName} does not exist.`,
        severity: userId !== null ? 'info' : 'high',
        statusCategory: userId !== null ? 'pass' : 'fail',
        tenantId: tenant.id,
        type: 'tenant.user-exists',
      })

      checks.push({
        category: 'tenant',
        message:
          groupId !== null
            ? `The tenant group ${tenantUserName} exists with GID ${groupId}.`
            : `The tenant group ${tenantUserName} does not exist.`,
        severity: groupId !== null ? 'info' : 'high',
        statusCategory: groupId !== null ? 'pass' : 'fail',
        tenantId: tenant.id,
        type: 'tenant.group-exists',
      })

      checks.push({
        category: 'tenant',
        message:
          tenantDirStat.error === null
            ? `The tenant directory ${tenantDir.path} exists.`
            : `The tenant directory ${tenantDir.path} does not exist.`,
        severity: tenantDirStat.error === null ? 'info' : 'high',
        statusCategory: tenantDirStat.error === null ? 'pass' : 'fail',
        tenantId: tenant.id,
        type: 'tenant.dir-exists',
      })

      checks.push({
        category: 'tenant',
        message: serviceStatus.serviceExists
          ? `The tenant service unit ${serviceUnitNames.start}.service exists.`
          : `The tenant service unit ${serviceUnitNames.start}.service does not exist.`,
        severity: serviceStatus.serviceExists ? 'info' : 'high',
        statusCategory: serviceStatus.serviceExists ? 'pass' : 'fail',
        tenantId: tenant.id,
        type: 'tenant.systemd-service-exists',
      })

      checks.push({
        category: 'tenant',
        message: serviceValid
          ? `The tenant service unit ${serviceUnitNames.start}.service is valid and loaded.`
          : `The tenant service unit ${serviceUnitNames.start}.service is not loaded or could not be validated.`,
        severity: serviceValid ? 'info' : 'high',
        statusCategory: serviceValid ? 'pass' : 'fail',
        tenantId: tenant.id,
        type: 'tenant.systemd-service-valid',
      })

      checks.push({
        category: 'tenant',
        message: statusMatchesDesired
          ? `The tenant service status matches the desired state (${expectedState}).`
          : `The tenant service status does not match the desired state (${expectedState}); observed state is ${serviceStatus.observedState}.`,
        severity: statusMatchesDesired ? 'info' : 'high',
        statusCategory: statusMatchesDesired ? 'pass' : 'fail',
        tenantId: tenant.id,
        type: 'tenant.systemd-status-matches-desired-state',
      })

      checks.push({
        category: 'tenant',
        message: isDiskSpaceSufficient
          ? `The tenant directory ${tenantDir.path} has sufficient disk space.`
          : `The tenant directory ${tenantDir.path} does not have sufficient disk space.`,
        severity: isDiskSpaceSufficient ? 'info' : 'high',
        statusCategory: isDiskSpaceSufficient ? 'pass' : 'fail',
        tenantId: tenant.id,
        type: 'tenant.disk-space-quota',
      })
    }

    return checks
  }

  private async checkCaddy(): Promise<SystemCheck[]> {
    const checks: SystemCheck[] = []

    const caddyBinary = await tryCatch(() => stat(BIN.caddy))

    checks.push({
      category: 'caddy',
      message:
        caddyBinary.error === null
          ? `Caddy is installed at ${BIN.caddy}.`
          : `Caddy is not installed at ${BIN.caddy}: ${caddyBinary.error.message}`,
      severity: caddyBinary.error === null ? 'info' : 'high',
      statusCategory: caddyBinary.error === null ? 'pass' : 'fail',
      type: 'caddy.installed',
    })

    const enabledResult = await tryCatch(() =>
      runCommand({
        args: ['is-enabled', 'caddy.service'],
        command: BIN.systemctl,
      })
    )
    const isEnabled =
      enabledResult.error === null && enabledResult.value === 'enabled'

    checks.push({
      category: 'caddy',
      message: isEnabled
        ? 'The Caddy service is enabled.'
        : 'The Caddy service is not enabled.',
      severity: isEnabled ? 'info' : 'high',
      statusCategory: isEnabled ? 'pass' : 'fail',
      type: 'caddy.service-enabled',
    })

    const activeResult = await tryCatch(() =>
      runCommand({
        args: ['is-active', 'caddy.service'],
        command: BIN.systemctl,
      })
    )

    const isActive =
      activeResult.error === null && activeResult.value === 'active'

    checks.push({
      category: 'caddy',
      message: isActive
        ? 'The Caddy service is active.'
        : 'The Caddy service is not active.',
      severity: isActive ? 'info' : 'high',
      statusCategory: isActive ? 'pass' : 'fail',
      type: 'caddy.service-active',
    })

    const caddyConfigPath = FILE_SYSTEM_ENTRIES.caddy.caddyFile.path
    const configResult = await tryCatch(() =>
      readFile(caddyConfigPath, 'utf-8')
    )

    const validationResult = await tryCatch(() =>
      runCommand({
        args: ['validate', '--config', caddyConfigPath],
        command: BIN.caddy,
      })
    )

    const configValid =
      configResult.error === null && validationResult.error === null

    checks.push({
      category: 'caddy',
      message: configValid
        ? 'The Caddy configuration is valid.'
        : 'The Caddy configuration is invalid or unreadable.',
      severity: configValid ? 'info' : 'high',
      statusCategory: configValid ? 'pass' : 'fail',
      type: 'caddy.config-valid',
    })

    const adminSocket = await tryCatch(() => stat('/run/caddy/admin.sock'))
    const tcpListeners = await tryCatch(() =>
      runCommand({
        args: ['-lnt'],
        command: '/usr/sbin/ss',
      })
    )

    const httpApiNotAccessible =
      adminSocket.error === null &&
      (tcpListeners.error !== null || !tcpListeners.value.includes(':2019 '))

    checks.push({
      category: 'caddy',
      message: httpApiNotAccessible
        ? 'The Caddy admin API is not exposed over TCP.'
        : 'The Caddy admin API is exposed over TCP.',
      severity: httpApiNotAccessible ? 'info' : 'high',
      statusCategory: httpApiNotAccessible ? 'pass' : 'fail',
      type: 'caddy.http-api-not-accessible',
    })

    return checks
  }
}
