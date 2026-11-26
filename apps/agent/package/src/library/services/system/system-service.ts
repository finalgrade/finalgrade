import { rename, writeFile } from 'node:fs/promises'
import { FILE_SYSTEM_ENTRIES } from '@repo/priv-helper/library/constant/paths/filesystem-entries.js'
import {
  type Settings,
  SettingsSchema,
} from '@repo/priv-helper/library/entites/settings/settings.js'
import {
  type SystemCheckCategoryEnum,
  SystemCheckCategoryEnumSchema,
} from '@repo/priv-helper/library/entites/systemcheck/check-types.js'
import type {
  SystemCheckSeverity,
  SystemCheckStatus,
} from '@repo/priv-helper/library/entites/systemcheck/system-check.js'
import { ensureFileSystemEntry } from '@repo/priv-helper/library/helper/create-filesystem-entry.js'
import type { SystemCheckOutput } from '@repo/priv-helper/library/services/system-check/dto/output.js'
import {
  type CalVer,
  createCalVer,
  createNanoId,
  type IntervalRunner,
  tryCatch,
} from '@repo/utils'
import { httpGet } from '@repo/utils/node'
import { remove } from 'fs-extra/esm'
import { chalk } from '#agent/helper/chalk.js'
import { IS_DEV } from '#agent/library/constant/dev.js'
import { Service } from '../service.js'
import type { UpdateS3ConfigInput, UpdateSettingsInput } from './dto/input.js'

export class SystemService extends Service {
  private heartBeatRunner: IntervalRunner | null = null

  public async setup(): Promise<void> {
    this.ctx.logger.info('Setting up system service...')
    await this.ctx.privilegedHelper.setup()
    await this.updateReleaseManifest()
  }

  public async getSettings(): Promise<Settings> {
    return await this.ctx.store.settings.get()
  }

  public async updateSettings(inputs: UpdateSettingsInput) {
    const settings = await this.ctx.store.settings.get()

    const result = await tryCatch(async () => {
      const domain = inputs.domain
        ? inputs.domain.trim().replace(/^https:\/\//, '')
        : undefined

      const updatedSettings = await this.ctx.store.settings.update({
        displayName: inputs.displayName,
        domain,
        serverId: settings.serverId || createNanoId<Settings['serverId']>(),
      })

      this.heartBeatRunner?.setInterval(
        updatedSettings.heartbeatIntervalSeconds * 1000
      )

      await this.ctx.privilegedHelper.sendHeartbeat()

      await this.audit('Updated agent settings', {
        action: {
          result: {
            settingsJson: SettingsSchema.toStore(updatedSettings),
            type: 'success',
          },
          type: 'agent.settings.change',
        },
        entityId: null,
        entityType: null,
      })
    })

    if (result.error) {
      await this.audit('Failed to update agent settings', {
        action: {
          result: {
            reason: {
              type: 'settings-update-failed',
            },
            type: 'failure',
          },
          type: 'agent.settings.change',
        },
        entityId: null,
        entityType: null,
      })

      throw result.error
    }
  }

  public async updateTenantBackupS3Config(inputs: UpdateS3ConfigInput) {
    const result = await tryCatch(async () => {
      const agentSecrets = await this.ctx.store.secrets.agent.get()

      const settings = await this.ctx.store.settings.update({
        tenantBackup_s3Config: inputs.s3Config,
      })

      await this.ctx.store.secrets.agent.set({
        agentBackupS3Secrets: agentSecrets?.agentBackupS3Secrets ?? null,
        tenantBackupS3Secrets: {
          accessKeyId: inputs.secrets.accessKeyId,
          secretAccessKey: inputs.secrets.secretAccessKey,
        },
      })

      await this.audit('Updated S3 tenant backup settings', {
        action: {
          result: {
            settingsJson: SettingsSchema.toStore(settings),
            type: 'success',
          },
          type: 'agent.settings.change',
        },
        entityId: null,
        entityType: null,
      })
    })

    if (result.error) {
      await this.audit('Failed to update S3 tenant backup settings', {
        action: {
          result: {
            reason: {
              type: 'settings-update-failed',
            },
            type: 'failure',
          },
          type: 'agent.settings.change',
        },
        entityId: null,
        entityType: null,
      })

      throw result.error
    }
  }

  public async updateAgentBackupS3Config(inputs: UpdateS3ConfigInput) {
    const result = await tryCatch(async () => {
      const agentSecrets = await this.ctx.store.secrets.agent.get()

      const settings = await this.ctx.store.settings.update({
        agentBackup_s3Config: inputs.s3Config,
      })

      await this.ctx.store.secrets.agent.set({
        agentBackupS3Secrets: {
          accessKeyId: inputs.secrets.accessKeyId,
          secretAccessKey: inputs.secrets.secretAccessKey,
        },
        tenantBackupS3Secrets: agentSecrets?.tenantBackupS3Secrets ?? null,
      })

      await this.audit('Updated S3 agent backup settings', {
        action: {
          result: {
            settingsJson: SettingsSchema.toStore(settings),
            type: 'success',
          },
          type: 'agent.settings.change',
        },
        entityId: null,
        entityType: null,
      })
    })

    if (result.error) {
      await this.audit('Failed to update S3 agent backup settings', {
        action: {
          result: {
            reason: {
              type: 'settings-update-failed',
            },
            type: 'failure',
          },
          type: 'agent.settings.change',
        },
        entityId: null,
        entityType: null,
      })

      throw result.error
    }
  }

  public async generateTenantBackupAgeKeys() {
    await this.ctx.privilegedHelper.generateTenantBackupAgeKeys(undefined)
  }

  public async updateReleaseManifest() {
    if (IS_DEV) {
      this.ctx.logger.info('Skipping download of releases in dev mode')
      return
    }

    const result = await tryCatch(async () =>
      httpGet('https://finalgra.de/releases.json', {
        maxSizeBytes: 10_000_000, // 10 MB
        timeoutMs: 10_000,
      })
    )

    if (result.error) {
      await this.audit('Failed to download releases', {
        action: {
          result: {
            reason: {
              type: 'release-manifest-download-failed',
            },
            type: 'failure',
          },
          type: 'agent.releasemanifest.update',
        },
        entityId: null,
        entityType: null,
      })

      throw result.error
    }

    const tempFile = `${FILE_SYSTEM_ENTRIES.agent.untrustedReleaseManifestFile.path}.tmp-${createNanoId()}`

    await writeFile(tempFile, result.value, 'utf-8')
    await rename(
      tempFile,
      FILE_SYSTEM_ENTRIES.agent.untrustedReleaseManifestFile.path
    )

    await ensureFileSystemEntry(
      FILE_SYSTEM_ENTRIES.agent.untrustedReleaseManifestFile
    )

    await this.ctx.privilegedHelper.createTrustedReleaseManifest()

    await remove(FILE_SYSTEM_ENTRIES.agent.untrustedReleaseManifestFile.path)

    this.ctx.logger.info('Updated release manifest')
  }

  public async listAppVersions(): Promise<CalVer[]> {
    if (IS_DEV) {
      return [createCalVer(new Date(), 0)]
    }

    const manifest = await this.ctx.store.trustedReleaseManifest.get()

    return manifest?.manifest.releases.map((r) => r.version).sort() ?? []
  }

  public async sendHeartBeat(): Promise<void> {
    await this.ctx.privilegedHelper.sendHeartbeat()
  }

  public async setAgentState(state: Settings['desiredState']): Promise<void> {
    const result = await tryCatch(async () => {
      await this.ctx.store.settings.update({
        desiredState: state,
      })

      await this.ctx.privilegedHelper.reconcileAgentDaemonService()

      if (state === 'running') {
        await this.audit('Started agent service', {
          action: {
            result: {
              type: 'success',
            },
            type: 'agent.service.start',
          },
          entityId: null,
          entityType: null,
        })
      } else {
        await this.audit('Stopped agent service', {
          action: {
            result: {
              type: 'success',
            },
            type: 'agent.service.stop',
          },
          entityId: null,
          entityType: null,
        })
      }
    })

    if (result.error) {
      if (state === 'running') {
        await this.audit('Failed to start agent service', {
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
        await this.audit('Failed to stop agent service', {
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

      throw result.error
    }
  }

  public async checkSystem(): Promise<void> {
    const result = await tryCatch(
      async () => await this.ctx.privilegedHelper.checkSystem()
    )

    if (result.error) {
      throw result.error
    }

    const settings = await this.ctx.store.settings.get()
    const tenants = await this.ctx.store.tenants.getAll({
      includeDeleted: true,
    })

    const sortedTenants = [...tenants].sort((left, right) => {
      return left.createdAt.getTime() - right.createdAt.getTime()
    })

    const backups = await this.ctx.store.backups.getAll()

    const systemCheck = result.value
    const categoryLabels = {
      backup: 'Backup',
      caddy: 'Caddy',
      host: 'Host',
      identity: 'Identity',
      permission: 'Permissions',
      tenant: 'Tenants',
    } satisfies Record<SystemCheckCategoryEnum, string>

    const statusStyles = {
      error: chalk.redBright,
      fail: chalk.red,
      not_applicable: chalk.gray,
      pass: chalk.green,
      warning: chalk.yellow,
    } satisfies Record<SystemCheckStatus, (text: string) => string>

    const severityStyles = {
      high: chalk.red,
      info: chalk.blue,
      low: chalk.yellow,
    } satisfies Record<SystemCheckSeverity, (text: string) => string>

    const statusIcons = {
      error: '✖',
      fail: '✕',
      not_applicable: '∅',
      pass: '✓',
      warning: '!',
    } satisfies Record<SystemCheckStatus, string>

    const overallStatusLabels = {
      degraded: 'Degraded',
      healthy: 'Healthy',
      unhealthy: 'Unhealthy',
    } satisfies Record<SystemCheckOutput['overallStatus'], string>

    const overallStatusColors = {
      degraded: chalk.yellow,
      healthy: chalk.green,
      unhealthy: chalk.red,
    } satisfies Record<
      SystemCheckOutput['overallStatus'],
      (text: string) => string
    >

    const renderCheck = (check: (typeof systemCheck.checks)[number]) => {
      const statusStyle = statusStyles[check.statusCategory]
      const severityStyle = severityStyles[check.severity]
      const statusIcon = statusIcons[check.statusCategory]

      console.log(
        `  ${statusStyle(`${statusIcon}`)} ${severityStyle(check.severity.toUpperCase())} ${chalk.bold(check.type)}: ${check.message}`
      )
    }

    const tenantChecksByTenant = sortedTenants.map((tenant) => ({
      checks: systemCheck.checks.filter(
        (check) =>
          check.category === 'tenant' &&
          'tenantId' in check &&
          check.tenantId === tenant.id
      ),
      tenant,
    }))

    SystemCheckCategoryEnumSchema.options.forEach((category) => {
      if (category === 'tenant') {
        tenantChecksByTenant.forEach(({ checks, tenant }) => {
          const sectionTitle = `${tenant.displayName} (${tenant.id})`

          console.log(chalk.bold.blue(sectionTitle))
          console.log(
            chalk.dim(
              `  Port: ${tenant.port} | Domain: ${tenant.slug}.${settings.domain} | Created: ${new Date(tenant.createdAt).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}`
            )
          )
          console.log(
            chalk.dim(`  ${'─'.repeat(Math.max(20, sectionTitle.length + 6))}`)
          )

          if (!checks.length) {
            console.log(chalk.dim('  No tenant checks available.'))
            console.log('')
            return
          }

          checks.forEach(renderCheck)
          console.log('')
        })

        return
      }

      const categoryChecks = systemCheck.checks.filter(
        (check) => check.category === category
      )
      const sectionTitle = `${categoryLabels[category]} (${categoryChecks.length})`

      console.log(chalk.bold.blue(sectionTitle))
      console.log(
        chalk.dim(`  ${'─'.repeat(Math.max(20, sectionTitle.length + 6))}`)
      )

      if (!categoryChecks.length) {
        console.log(chalk.dim('  No checks available for this category.'))
        console.log('')
        return
      }

      categoryChecks.forEach(renderCheck)
      console.log('')
    })

    console.log(chalk.bold.blue('Summary'))
    console.log(chalk.dim(`  ${'─'.repeat(30)}`))
    console.log(
      `${chalk.dim('Duration:')} ${chalk.blue(`${systemCheck.durationMs} ms`)} ${chalk.dim('|')} ${chalk.dim('Version:')} ${chalk.bold(systemCheck.version)}`
    )
    console.log(
      `${tenants.length} tenants (${tenants.filter((t) => t.deletedAt).length} deleted) | ${backups.length} backups`
    )
    console.log(
      `${chalk.bold('Overall status')} ${chalk.dim(':')} ${overallStatusColors[systemCheck.overallStatus](overallStatusLabels[systemCheck.overallStatus])}`
    )
    console.log(
      ` ${chalk.bold('Total:')} ${systemCheck.summary.total}  ${chalk.bold('Passed:')} ${systemCheck.summary.passed}  ${chalk.bold('Failed:')} ${systemCheck.summary.failed}`
    )
    console.log(
      ` ${chalk.bold('Warnings:')} ${systemCheck.summary.warnings}  ${chalk.bold('Errors:')} ${systemCheck.summary.errors}  ${chalk.bold('Not applicable:')} ${systemCheck.summary.notApplicable}`
    )
    console.log(
      ` ${chalk.bold('Info:')} ${systemCheck.summary.info}  ${chalk.bold('Low:')} ${systemCheck.summary.low}  ${chalk.bold('High:')} ${systemCheck.summary.high}`
    )
    console.log('')
  }

  public async cleanUp(): Promise<void> {}
}
