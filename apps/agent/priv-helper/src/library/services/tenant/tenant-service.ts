import { stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import {
  getNpmPackageIntegrity,
  NPM_PACKAGE_NAME,
} from '@repo/release-manifest'
import { CalVerSchema, Saga, tryCatch } from '@repo/utils'
import { glob } from '@repo/utils/node'
import { ensureFile, move, remove } from 'fs-extra/esm'
import { IS_DEV } from '#priv-helper/library/constant/dev.js'
import type { CaddyProxyConfig } from '#priv-helper/library/context/proxy/reverse-proxy.js'
import type { Tenant } from '#priv-helper/library/entites/tenant/tenant.js'
import { FILE_SYSTEM_ENTRIES } from '../../constant/paths/filesystem-entries.js'
import { createTenantUserName } from '../../constant/user.js'
import { ensureFileSystemEntry } from '../../helper/create-filesystem-entry.js'
import { type AppBuild, buildApp } from '../../helper/linux/app-build.js'
import {
  deleteLinuxUserAndGroup,
  ensureLinuxUser,
} from '../../helper/linux/commands.js'
import { Service } from '../service.js'

// only these packages get their npm lifecycle scripts executed,
// and only inside the build sandbox
const NATIVE_APP_PACKAGES = ['better-sqlite3', 'puppeteer']

export class TenantService extends Service {
  private async getTenants(): Promise<Tenant[]> {
    const tenants = await this.ctx.store.tenants.getAll()

    return tenants.filter((t) => t.deletedAt === null && t.state !== 'failed')
  }

  private async updateProxy() {
    const tenants = await this.getTenants()
    const settings = await this.ctx.store.settings.get()

    const targets = await Promise.all(
      tenants.map(
        async (t) =>
          ({
            contract: await this.ctx.appContracts.get(t.appVersion),
            port: t.port,
            proxyServerSecret: t.proxyServerSecret,
            slug: t.slug,
          }) satisfies CaddyProxyConfig['targets'][0]
      )
    )

    await this.ctx.proxy.update({
      domain: settings.domain,
      targets,
    })
  }

  private async reconcileServiceUnits() {
    const tenants = await this.getTenants()
    await this.ctx.processManager.reconcile(tenants)
  }

  public async provideTenant(input: Tenant['id']) {
    const tenant = await this.ctx.store.tenants.getById(input, {
      includeDeleted: true,
    })

    if (!tenant) {
      throw new Error(`Tenant with id ${input} not found`)
    }

    const tenantUserName = createTenantUserName(tenant.id)

    const saga = new Saga()

    saga.addStep('ensure user', {
      apply: async () => {
        return await ensureLinuxUser(tenantUserName)
      },
      compensate: async ({ created }) => {
        if (!created) {
          return
        }

        await deleteLinuxUserAndGroup(tenantUserName)
      },
    })

    const tenantDirEntry = FILE_SYSTEM_ENTRIES.tenants.tenantDir(tenant.id)

    saga.addStep('ensure tenant dir', {
      apply: async () => {
        return ensureFileSystemEntry(tenantDirEntry)
      },
      compensate: async ({ created }) => {
        if (!created) {
          return
        }

        await remove(tenantDirEntry.path)
      },
    })

    const tenantAppDirEntry = FILE_SYSTEM_ENTRIES.tenants.tenantAppDir(
      tenant.id
    )

    saga.addStep('ensure app dir', {
      apply: async () => {
        return ensureFileSystemEntry(tenantAppDirEntry)
      },
      compensate: async ({ created }) => {
        if (!created) {
          return
        }

        await remove(tenantAppDirEntry.path)
      },
    })

    saga.addStep('ensure backups dir', {
      apply: async () => {
        // the agent cannot create it itself, because the tenant dir is owned by root
        return ensureFileSystemEntry(
          FILE_SYSTEM_ENTRIES.tenants.tenantBackupsDir(tenant.id)
        )
      },
      compensate: async () => {
        // removed together with the tenant dir
      },
    })

    saga.addStep('update proxy', {
      apply: async () => {
        await this.updateProxy()
      },
      compensate: async () => {
        await this.updateProxy()
      },
    })

    saga.addStep('update services', {
      apply: async () => {
        await this.reconcileServiceUnits()
      },
      compensate: async () => {
        await this.reconcileServiceUnits()
      },
    })

    saga.addStep('end provisioning', {
      apply: async () => {
        let tenantState = tenant.state

        if (tenantState === 'provisioning') {
          tenantState = 'provisioned'
        } else if (tenantState === 'deleting') {
          tenantState = 'deleted'
        }

        await this.ctx.store.tenants.upsert({
          ...tenant,
          state: tenantState,
        })
      },
      compensate: async () => {
        // no compensation for this step
      },
    })

    const result = await tryCatch(() => saga.execute())

    if (result.error) {
      await this.ctx.store.tenants.upsert({
        ...tenant,
        state: 'failed',
      })
      await this.updateProxy()
      await this.reconcileServiceUnits()

      throw new Error(`Failed to provision tenant: ${result.error.message}`, {
        cause: result.error,
      })
    }

    // update tenant license
    const licenseToken = await this.ctx.licenseManager.get()

    try {
      await this.ctx.licenseManager.createTenantLicense(tenant, licenseToken)
    } catch (error) {
      this.ctx.logger.error(
        `Failed to create tenant license for tenant ${tenant.id}`,
        error as Error
      )
    }
  }

  public async purge(tenantId: Tenant['id']) {
    const tenant = await this.ctx.store.tenants.getById(tenantId)

    if (!tenant) {
      await this.audit(`Failed to purge tenant ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'tenant-not-found',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.purge',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })

      return
    }

    if (tenant.deletedAt === null) {
      await this.audit(`Failed to purge tenant ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'tenant-not-deleted',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.purge',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })

      throw new Error(`Tenant with id ${tenantId} is not deleted`)
    }

    const settings = await this.ctx.store.settings.get()

    const timeDifference = Date.now() - new Date(tenant.deletedAt).getTime()

    if (timeDifference < settings.tenantDeletionGracePeriodSeconds * 1000) {
      await this.audit(`Failed to purge tenant ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'tenant-within-grace-period',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.purge',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })

      throw new Error(
        `Tenant with id ${tenantId} is within the deletion grace period`
      )
    }

    const tenantUserName = createTenantUserName(tenant.id)

    const saga = new Saga()

    saga.addStep('stop and remove service', {
      apply: async () => {
        const tenants = await this.ctx.store.tenants.getAll()

        await this.ctx.processManager.reconcile(
          tenants.filter((t) => t.id !== tenant.id && t.deletedAt === null)
        )
      },
      compensate: async () => {
        await this.reconcileServiceUnits()
      },
    })

    const tenantAppDirEntry = FILE_SYSTEM_ENTRIES.tenants.tenantAppDir(
      tenant.id
    )
    const tenantAppDirTemp = `${tenantAppDirEntry.path}_deleted_${Date.now()}`

    saga.addStep('remove tenant app dir', {
      apply: async () => {
        await move(tenantAppDirEntry.path, tenantAppDirTemp)
      },
      compensate: async () => {
        await move(tenantAppDirTemp, tenantAppDirEntry.path)
        await ensureFileSystemEntry(tenantAppDirEntry)
      },
    })

    saga.addStep('update proxy', {
      apply: async () => {
        await this.updateProxy()
      },
      compensate: async () => {
        await this.updateProxy()
      },
    })

    saga.addStep('delete tenant from store', {
      apply: async () => {
        await this.ctx.store.tenants.delete(tenant.id)
      },
      compensate: async () => {
        await this.ctx.store.tenants.upsert(tenant)
      },
    })

    // last step: the data is wiped irreversibly, so nothing that can fail and be rolled back may follow
    saga.addStep('delete tenant data and linux user', {
      apply: async () => {
        await this.ctx.tenantFs.clearDir({
          dirPath: tenantAppDirTemp,
          tenantId: tenant.id,
        })

        await remove(FILE_SYSTEM_ENTRIES.tenants.tenantDir(tenant.id).path)

        await deleteLinuxUserAndGroup(tenantUserName)
      },
      compensate: async () => {
        await ensureLinuxUser(tenantUserName)
      },
    })

    const result = await tryCatch(() => saga.execute())

    if (result.error) {
      await this.ctx.store.tenants.upsert({
        ...tenant,
        state: 'cleanup_required',
      })

      await this.audit(`Failed to purge tenant ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'failed',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.purge',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })

      throw new Error(`Failed to purge tenant: ${result.error.message}`, {
        cause: result.error,
      })
    }

    await this.audit(`Purged tenant ${tenantId}`, {
      action: {
        result: {
          type: 'success',
        },
        tenantId,
        type: 'tenant.purge',
      },
      entityId: tenantId,
      entityType: 'tenant',
    })
  }

  private async ensureTenantAppVersion(
    appVersion: Tenant['appVersion']
  ): Promise<void> {
    if (IS_DEV) {
      return
    }

    const releaseManifest = await this.ctx.store.trustedReleaseManifest.get()

    const release = releaseManifest?.manifest.releases.find(
      (r) => r.version === appVersion
    )

    if (!release) {
      await this.audit(`Failed to install app version ${appVersion}`, {
        action: {
          result: {
            reason: {
              type: 'app-install-failed',
            },
            type: 'failure',
          },
          type: 'agent.app.install',
        },
        entityId: null,
        entityType: null,
      })

      throw new Error(
        `Version ${appVersion} not found in trusted release manifest`
      )
    }

    const appInstallationFileSystemEntry =
      FILE_SYSTEM_ENTRIES.agentInstallation.appInstallationDir(release.version)

    const installationCompleteFile = join(
      appInstallationFileSystemEntry.path,
      '.installation-complete'
    )

    const isInstallationComplete = await stat(installationCompleteFile)
      .then((s) => s.isFile())
      .catch(() => false)

    if (isInstallationComplete) {
      return
    }

    const contract = await this.ctx.appContracts.get(release.version)

    const buildHolder: { current: AppBuild | null } = { current: null }

    const saga = new Saga()

    saga.addStep('build app version', {
      apply: async () => {
        const integrity = await getNpmPackageIntegrity(release.version)

        if (integrity !== release.integrity) {
          throw new Error(
            `Integrity mismatch for version ${release.version}. Expected: ${release.integrity}, got: ${integrity}`
          )
        }

        buildHolder.current = await buildApp({
          browserCacheDir: contract.browserCacheDir,
          nativePackages: NATIVE_APP_PACKAGES,
          packageName: NPM_PACKAGE_NAME,
          version: release.version,
        })
      },
      compensate: async () => {
        await buildHolder.current?.cleanup()
      },
    })

    saga.addStep('install built app version', {
      apply: async () => {
        if (!buildHolder.current) {
          throw new Error('The app build did not produce an installation')
        }

        await ensureFileSystemEntry(
          FILE_SYSTEM_ENTRIES.agentInstallation.appInstallationRootDir
        )

        // a previous attempt may have left an incomplete directory behind
        await remove(appInstallationFileSystemEntry.path)
        await move(
          buildHolder.current.appDir,
          appInstallationFileSystemEntry.path
        )
        await ensureFileSystemEntry(appInstallationFileSystemEntry)
      },
      compensate: async () => {
        await remove(appInstallationFileSystemEntry.path)
      },
    })

    const result = await tryCatch(() => saga.execute())

    await tryCatch(async () => buildHolder.current?.cleanup())

    if (result.error) {
      await this.audit(`Failed to install app version ${appVersion}`, {
        action: {
          result: {
            reason: {
              type: 'app-install-failed',
            },
            type: 'failure',
          },
          type: 'agent.app.install',
        },
        entityId: null,
        entityType: null,
      })

      throw new Error(
        `Failed to install app version: ${result.error.message}`,
        {
          cause: result.error,
        }
      )
    }

    await ensureFile(installationCompleteFile)

    await this.audit(`Installed app version ${appVersion}`, {
      action: {
        result: {
          type: 'success',
        },
        type: 'agent.app.install',
      },
      entityId: null,
      entityType: null,
    })

    return
  }

  public async deleteUnusedAppVersions(): Promise<void> {
    const tenants = await this.ctx.store.tenants.getAll({
      includeDeleted: true,
    })

    const usedVersions = new Set(tenants.map((t) => t.appVersion))

    const versionsToDelete = new Set<string>()

    const installedDirs = await glob(
      FILE_SYSTEM_ENTRIES.agentInstallation.appInstallationDir('*').path
    )

    const installedVersions = installedDirs.map((dir) =>
      CalVerSchema.parse(basename(dir))
    )

    installedVersions.forEach((version) => {
      if (!usedVersions.has(version)) {
        versionsToDelete.add(version)
      }
    })

    for (const version of versionsToDelete) {
      const versionDir =
        FILE_SYSTEM_ENTRIES.agentInstallation.appInstallationDir(version)

      await remove(versionDir.path)
    }
  }

  public async startService(tenantId: Tenant['id']): Promise<void> {
    const tenant = await this.ctx.store.tenants.getById(tenantId)

    if (!tenant) {
      await this.audit(`Failed to start tenant service ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'tenant-not-found',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.server.start',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })
      throw new Error(`Tenant with id ${tenantId} not found`)
    }

    await this.ctx.store.tenants.upsert({
      ...tenant,
      desiredState: 'running',
    })

    try {
      await this.ensureTenantAppVersion(tenant.appVersion)
    } catch (error) {
      await this.audit(`Failed to start tenant service ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'tenant-app-version-not-provided',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.server.start',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })

      throw error
    }

    try {
      await this.ctx.processManager.start(tenant.id)
    } catch (error) {
      await this.audit(`Failed to start tenant service ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'start-failed',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.server.start',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })

      throw error
    }

    await this.audit(`Started tenant service ${tenant.id}`, {
      action: {
        result: {
          type: 'success',
        },
        tenantId: tenant.id,
        type: 'tenant.server.start',
      },
      entityId: tenant.id,
      entityType: 'tenant',
    })
  }

  public async stopService(tenantId: Tenant['id']): Promise<void> {
    const tenant = await this.ctx.store.tenants.getById(tenantId)

    if (!tenant) {
      await this.audit(`Failed to stop tenant service ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'tenant-not-found',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.server.stop',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })
      throw new Error(`Tenant with id ${tenantId} not found`)
    }

    await this.ctx.store.tenants.upsert({
      ...tenant,
      desiredState: 'stopped',
    })

    try {
      await this.ctx.processManager.stop(tenant.id)
    } catch (error) {
      await this.audit(`Failed to stop tenant service ${tenantId}`, {
        action: {
          result: {
            reason: {
              type: 'stop-failed',
            },
            type: 'failure',
          },
          tenantId,
          type: 'tenant.server.stop',
        },
        entityId: tenantId,
        entityType: 'tenant',
      })

      throw error
    }

    await this.audit(`Stopped tenant service ${tenant.id}`, {
      action: {
        result: {
          type: 'success',
        },
        tenantId: tenant.id,
        type: 'tenant.server.stop',
      },
      entityId: tenant.id,
      entityType: 'tenant',
    })
  }
}
