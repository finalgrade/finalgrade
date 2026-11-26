import { confirm, password, select } from '@inquirer/prompts'
import { AgePrivateIdentitySchema } from '@repo/priv-helper/library/helper/age/types.js'
import { runBatchesInSequence } from '@repo/utils'
import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { UpdateS3ConfigInputSchema } from '#agent/library/services/system/dto/input.js'
import { callService } from '../../helper/call-service.js'
import { ensureSudo } from '../../helper/ensure-sudo.js'
import { formatAgentBackup } from '../../helper/format-logs.js'
import { s3ConfigInput } from '../../helper/s3-config-input.js'

export const createAgentBackupRestoreCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('restore')
    .description('Restore the agent (and optionally all tenants) from S3')
    .action(async () => {
      const { logger } = ctx

      ensureSudo(ctx)

      const backups = await callService(ctx, () =>
        lib.agentBackupService.list()
      )

      if (backups.length === 0) {
        logger.error('No agent backups found.')
        process.exit(1)
      }

      const agentBackupId = await select({
        choices: backups.map((backup) => ({
          name: formatAgentBackup(backup),
          value: backup.id,
        })),
        message: 'Which agent backup do you want to restore?',
      })

      // the master private identity is only kept in memory and never stored on the server
      const privateIdentity = AgePrivateIdentitySchema.parse(
        await password({
          mask: '*',
          message: 'Enter the master private key (AGE-SECRET-KEY-PQ-1...):',
          validate: (value) =>
            AgePrivateIdentitySchema.safeParse(value).success ||
            'Invalid age private identity',
        })
      )

      const restoreTenantData = await confirm({
        default: true,
        message:
          'Do you also want to restore the data of all tenants from their latest S3 backups?',
      })

      logger.info('Restoring agent backup...')

      const restoredBackup = await callService(ctx, () =>
        lib.agentBackupService.restore({ agentBackupId, privateIdentity })
      )

      logger.info(
        `Agent backup ${agentBackupId} restored successfully. Provisioned ${restoredBackup.length} tenant(s).`
      )

      if (!restoreTenantData) {
        return
      }

      // the restored settings contain the S3 config, but S3 credentials are never part of a backup
      if (!(await lib.tenantBackupService.hasS3Config())) {
        logger.info('The S3 credentials for tenant backups are missing.')

        const settings = await lib.systemService.getSettings()
        const nextS3Config = await s3ConfigInput(settings.tenantBackup_s3Config)

        await lib.systemService.updateTenantBackupS3Config(
          UpdateS3ConfigInputSchema.decode({
            s3Config: nextS3Config.s3Config,
            secrets: nextS3Config.secrets,
          })
        )
      }

      await runBatchesInSequence(
        restoredBackup,
        async ([tenantId]) => {
          const result = await callService(ctx, () =>
            lib.tenantBackupService.restoreLatestFromS3({
              privateIdentity,
              tenantId,
            })
          )

          logger.info(
            `Restored the data of tenant ${tenantId} from backup ${result}.`
          )
        },
        1
      )
    })
}
