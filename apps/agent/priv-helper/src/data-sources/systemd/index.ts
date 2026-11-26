import { writeFile } from 'node:fs/promises'
import { runCommand } from '@repo/utils/node'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import {
  AGENT_GROUP_NAME,
  AGENT_USER_NAME,
  createTenantUserName,
} from '#priv-helper/library/constant/user.js'
import { ensureFileSystemEntry } from '#priv-helper/library/helper/create-filesystem-entry.js'
import { BIN } from '../../library/constant/bin.js'
import type { AppContracts } from '../../library/context/app-contracts.js'
import type { ProcessManager } from '../../library/context/process-manager.js'
import type { Tenant } from '../../library/entites/tenant/tenant.js'
import { AGENT_SERVICE_NAME } from './const.js'
import { reloadSystemdDaemon } from './helper/reload.js'
import {
  createSystemdUnitNames,
  getTenantSystemUnitNames,
} from './helper/service-names.js'
import { ServiceUnit } from './helper/service-unit.js'

export const createSystemDProcessManager = (
  appContracts: AppContracts
): ProcessManager => {
  return {
    createBackup: async (id) => {
      const serviceNames = createSystemdUnitNames(id)

      await runCommand({
        args: ['start', serviceNames.createBackup],
        command: BIN.systemctl,
      })
    },

    getStatus: async (id: Tenant['id']) => {
      const unit = new ServiceUnit(createSystemdUnitNames(id).start)
      const status = await unit.getServiceStatus()
      return status
    },
    reconcile: async (tenants) => {
      const existingTenantUnits = await getTenantSystemUnitNames()

      const nextTenantUnitNames = tenants.flatMap((tenant) =>
        Object.values(createSystemdUnitNames(tenant.id))
      )

      const obsoleteUnits = existingTenantUnits.filter(
        (existingUnit) =>
          !nextTenantUnitNames.some((nextUnit) => nextUnit === existingUnit)
      )

      for (const unit of obsoleteUnits) {
        const serviceUnit = new ServiceUnit(unit)
        await serviceUnit.remove()
      }

      const changedStartUnitTenantIds = new Set<Tenant['id']>()

      await Promise.all(
        tenants.map(async (tenant) => {
          const tenantUnitNames = createSystemdUnitNames(tenant.id)
          const tenantUserName = createTenantUserName(tenant.id)

          const startUnit = new ServiceUnit(tenantUnitNames.start)

          const createBackupUnit = new ServiceUnit(tenantUnitNames.createBackup)

          const restoreBackupUnit = new ServiceUnit(
            tenantUnitNames.restoreBackup
          )

          const contract = await appContracts.get(tenant.appVersion)

          const appInstallationDir =
            FILE_SYSTEM_ENTRIES.agentInstallation.appInstallationDir(
              tenant.appVersion
            ).path

          const appCliBinPath = contract.cliBinPath(appInstallationDir)

          const tenantAppDirEntry = FILE_SYSTEM_ENTRIES.tenants.tenantAppDir(
            tenant.id
          )

          const environmentVariables = contract.environmentVars({
            appInstallationDir,
            appRootDir: tenantAppDirEntry.path,
            licenseTokenFile: FILE_SYSTEM_ENTRIES.tenants.tenantLicenseFile(
              tenant.id
            ).path,
            tenant,
          })

          const proxyServerSecretFile =
            FILE_SYSTEM_ENTRIES.tenants.tenantProxyServerSecretFile(tenant.id)

          await ensureFileSystemEntry(proxyServerSecretFile)
          await writeFile(
            proxyServerSecretFile.path,
            tenant.proxyServerSecret,
            'utf-8'
          )

          const startUnitHasChanged = await startUnit.upsert({
            cwd: tenantAppDirEntry.path,
            description: `School Service ${tenant.id}`,
            environmentVariables,
            execStart: `${BIN.node} ${appCliBinPath}`,
            groupName: tenantUserName,
            loadCredentials: [
              `${contract.proxySecretCredentialName}:${proxyServerSecretFile.path}`,
            ],
            readWritePaths: [tenantAppDirEntry.path],
            restartPreventExitStatus: contract.restartPreventExitStatus,
            userName: tenantUserName,
          })

          if (startUnitHasChanged) {
            changedStartUnitTenantIds.add(tenant.id)
          }

          await createBackupUnit.upsert({
            cwd: tenantAppDirEntry.path,
            description: `Create Backup Service ${tenant.id}`,
            environmentVariables,
            execStart: `${BIN.node} ${appCliBinPath} control '${contract.controlInput('create-backup')}'`,
            groupName: tenantUserName,
            readWritePaths: [tenantAppDirEntry.path],
            restartPreventExitStatus: contract.restartPreventExitStatus,
            type: 'oneshot',
            userName: tenantUserName,
          })

          await restoreBackupUnit.upsert({
            cwd: tenantAppDirEntry.path,
            description: `Restore Backup Service ${tenant.id}`,
            environmentVariables,
            execStart: `${BIN.node} ${appCliBinPath} control '${contract.controlInput('restore-backup')}'`,
            groupName: tenantUserName,
            readWritePaths: [tenantAppDirEntry.path],
            restartPreventExitStatus: contract.restartPreventExitStatus,
            type: 'oneshot',
            userName: tenantUserName,
          })
        })
      )

      // Reload systemd to recognize the new service
      await reloadSystemdDaemon()

      for (const tenant of tenants) {
        const unitNames = createSystemdUnitNames(tenant.id)

        const startUnit = new ServiceUnit(unitNames.start)
        const createBackupUnit = new ServiceUnit(unitNames.createBackup)
        const restoreBackupUnit = new ServiceUnit(unitNames.restoreBackup)

        const shouldBeActive =
          tenant.deletedAt === null && tenant.desiredState === 'running'

        if (!shouldBeActive) {
          await startUnit.stop()

          await startUnit.disable()
          await createBackupUnit.disable()
          await restoreBackupUnit.disable()

          continue
        }

        await startUnit.enable()
        await createBackupUnit.enable()
        await restoreBackupUnit.enable()

        if (changedStartUnitTenantIds.has(tenant.id)) {
          await startUnit.restart()
        } else {
          await startUnit.start()
        }
      }
    },
    reconcileAgentDeamonService: async ({ active }) => {
      const agentService = new ServiceUnit(AGENT_SERVICE_NAME, {
        riskLevelThreshold: 3,
      })

      await agentService.upsert({
        cwd: FILE_SYSTEM_ENTRIES.agentInstallation.agentInstallationDir.path,
        description: 'Finalgrade Agent',
        emptyAmbientCapabilities: false,
        emptyCapabilityBoundingSet: false,
        execStart: `${BIN.node} ${FILE_SYSTEM_ENTRIES.agentInstallation.binAgent.path} daemon`,
        execStartPre: `+${FILE_SYSTEM_ENTRIES.agentInstallation.binPrivHelper.path} setup`,
        groupName: AGENT_GROUP_NAME,
        ipAddressDeny: false,
        noNewPrivileges: false,
        readWritePaths: [
          FILE_SYSTEM_ENTRIES.agentConfig.agentConfigDir.path,
          FILE_SYSTEM_ENTRIES.agent.rootDir.path,
        ],
        type: 'simple',
        userName: AGENT_USER_NAME,
      })

      await reloadSystemdDaemon()

      if (active) {
        await agentService.enable()
        await agentService.start()
      } else {
        await agentService.stop()
        await agentService.disable()
      }
    },

    restart: async (id: Tenant['id']) => {
      const unit = new ServiceUnit(createSystemdUnitNames(id).start)
      await unit.restart()
    },

    restoreBackup: async (id) => {
      const unit = new ServiceUnit(createSystemdUnitNames(id).restoreBackup)
      await unit.start()
    },

    start: async (id: Tenant['id']) => {
      const unit = new ServiceUnit(createSystemdUnitNames(id).start)
      await unit.start()
    },

    stop: async (id: Tenant['id']) => {
      const unit = new ServiceUnit(createSystemdUnitNames(id).start)
      await unit.stop()
    },
  }
}
