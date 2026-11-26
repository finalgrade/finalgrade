import { readFile } from 'node:fs/promises'
import { verifyReleaseManifest } from '@repo/release-manifest'
import { tryCatch } from '@repo/utils'
import { remove } from 'fs-extra/esm'
import type { Tenant } from '#priv-helper/library/entites/tenant/tenant.js'
import type { TenantServiceStatus } from '#priv-helper/library/entites/tenant/tenant-service-status.js'
import { ensureFileSystemEntry } from '#priv-helper/library/helper/create-filesystem-entry.js'
import { FILE_SYSTEM_ENTRIES } from '../../constant/paths/filesystem-entries.js'
import { getDiskSpace } from '../../helper/linux/disk.js'
import { Service } from '../service.js'
import { HeartBeatDataSchema } from './dto/heartbeat.js'
import { signHeartBeatData } from './helper/hmac.js'

export class SystemService extends Service {
  public async setup(): Promise<void> {
    await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.base.rootDir)
    await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agent.rootDir)
    await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agent.tempDir)
    await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.base.appBuildRootDir)

    await Promise.all([
      ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agentInstallation.binAgent),
      ensureFileSystemEntry(
        FILE_SYSTEM_ENTRIES.agentInstallation.binPrivHelper
      ),
      ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agentConfig.agentConfigDir),
      ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.tenants.tenantsDir),
    ])

    await this.ctx.proxy.ensureAdminSocketReady()

    await this.reconcileAgentDaemonService()
  }

  public async createTrustedReleaseManifest(): Promise<void> {
    const untrustedManifestContent = await tryCatch(() => {
      return readFile(
        FILE_SYSTEM_ENTRIES.agent.untrustedReleaseManifestFile.path,
        'utf-8'
      )
    })

    if (untrustedManifestContent.error) {
      throw new Error(
        `Failed to read untrusted release manifest: ${untrustedManifestContent.error.message}`
      )
    }

    const prevManifest = await this.ctx.store.trustedReleaseManifest.get()

    const MAX_LENGTH = 10 * 1024 * 1024 // 10 MB

    if (untrustedManifestContent.value.length > MAX_LENGTH) {
      await this.audit('Untrusted release manifest is too large', {
        action: {
          result: {
            reason: {
              type: 'release-manifest-too-large',
            },
            type: 'failure',
          },
          type: 'agent.releasemanifest.update',
        },
        entityId: null,
        entityType: null,
      })

      throw new Error(
        `Untrusted release manifest is too large: ${untrustedManifestContent.value.length} bytes`
      )
    }

    const verificationResult = await tryCatch(() =>
      verifyReleaseManifest(untrustedManifestContent.value)
    )

    if (verificationResult.error) {
      await this.audit('Failed to verify release manifest', {
        action: {
          result: {
            reason: {
              type: 'release-manifest-verify-failed',
            },
            type: 'failure',
          },
          type: 'agent.releasemanifest.update',
        },
        entityId: null,
        entityType: null,
      })

      throw new Error(
        `Failed to verify release manifest: ${verificationResult.error.message}`
      )
    }

    const trustedManifest = verificationResult.value

    if (
      prevManifest &&
      trustedManifest.sequence < prevManifest.highestAcceptedSequence
    ) {
      await this.audit('Release manifest has an outdated sequence number', {
        action: {
          result: {
            reason: {
              type: 'release-manifest-outdated-sequence-number',
            },
            type: 'failure',
          },
          type: 'agent.releasemanifest.update',
        },
        entityId: null,
        entityType: null,
      })

      throw new Error(
        `Release manifest has an outdated sequence number: ${trustedManifest.sequence}`
      )
    }

    // Only update a manifest file with a higher sequence
    if (
      !prevManifest ||
      trustedManifest.sequence > prevManifest.highestAcceptedSequence
    ) {
      await this.ctx.store.trustedReleaseManifest.set({
        acceptedAt: new Date(),
        highestAcceptedSequence: trustedManifest.sequence,
        manifest: trustedManifest,
      })

      await this.audit('Updated trusted release manifest', {
        action: {
          result: {
            type: 'success',
          },
          type: 'agent.releasemanifest.update',
        },
        entityId: null,
        entityType: null,
      })
    }

    await remove(FILE_SYSTEM_ENTRIES.agent.untrustedReleaseManifestFile.path)
  }

  public async reconcileAgentDaemonService(): Promise<void> {
    const settings = await this.ctx.store.settings.get()

    const daemonServiceActive = settings.desiredState === 'running'

    try {
      await this.ctx.processManager.reconcileAgentDeamonService({
        active: daemonServiceActive,
      })

      await this.audit(
        daemonServiceActive
          ? 'Started agent daemon service'
          : 'Stopped agent daemon service',
        {
          action: {
            result: {
              type: 'success',
            },
            type: daemonServiceActive
              ? 'agent.service.start'
              : 'agent.service.stop',
          },
          entityId: null,
          entityType: null,
        }
      )
    } catch (error) {
      if (daemonServiceActive) {
        await this.audit('Failed to start agent daemon service', {
          action: {
            result: {
              reason: {
                type: 'service-start-failed',
              },
              type: 'failure',
            },
            type: 'agent.service.start',
          },
          entityId: null,
          entityType: null,
        })
      } else {
        await this.audit('Failed to stop agent daemon service', {
          action: {
            result: {
              reason: {
                type: 'service-stop-failed',
              },
              type: 'failure',
            },
            type: 'agent.service.stop',
          },
          entityId: null,
          entityType: null,
        })
      }

      throw error
    }
  }

  public async sendHeartbeat(): Promise<void> {
    const { serverId, controlPanelUrl } = await this.ctx.store.settings.get()

    if (!controlPanelUrl) {
      // we don't send any heartbeats
      return
    }

    const diskSpace = await getDiskSpace('/')

    const tenants = await this.ctx.store.tenants.getAll()

    if (!serverId) {
      throw new Error('Server ID is not set in settings')
    }

    const tenantState = new Map<Tenant['id'], TenantServiceStatus>()

    await Promise.all(
      tenants.map(async (tenant) => {
        tenantState.set(
          tenant.id,
          await this.ctx.processManager.getStatus(tenant.id)
        )
      })
    )

    const heartBeatData = HeartBeatDataSchema.decode({
      disk: {
        free: Number(diskSpace.freeBytes),
        total: Number(diskSpace.totalBytes),
      },
      schemaVersion: 1,
      sendAt: new Date().toISOString(),
      serverId,
      tenants: tenants.map((tenant) => {
        return {
          appVersion: tenant.appVersion,
          createdAt: tenant.createdAt.toISOString(),
          deletedAt: tenant.deletedAt?.toISOString() ?? null,
          desiredState: tenant.desiredState,
          displayName: tenant.displayName,
          observedState: tenantState.get(tenant.id)?.observedState ?? 'unknown',
          schoolId: tenant.schoolId,
          slug: tenant.slug,
          tenantId: tenant.id,
          updatedAt: tenant.updatedAt.toISOString(),
        }
      }),
    })

    const secrets = await this.ctx.store.secrets.root.get()

    if (!secrets?.sharedSecret) {
      throw new Error('Shared secret is not set in root secrets')
    }

    const heartBeatOutput = signHeartBeatData(
      heartBeatData,
      secrets.sharedSecret
    )

    await this.ctx.http.post(`${controlPanelUrl}/heartbeat`, heartBeatOutput)
  }
}
