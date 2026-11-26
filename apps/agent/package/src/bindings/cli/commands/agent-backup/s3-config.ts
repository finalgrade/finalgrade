import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { UpdateS3ConfigInputSchema } from '#agent/library/services/system/dto/input.js'
import { callService } from '../../helper/call-service.js'
import { ensureSudo } from '../../helper/ensure-sudo.js'
import { s3ConfigInput } from '../../helper/s3-config-input.js'

export const createUpdateAgentBackupS3ConfigCommand = (
  lib: Library,
  ctx: Context
) => {
  return new Command()
    .command('s3-config')
    .description('Configure S3 backups of the agent')
    .action(async () => {
      ensureSudo(ctx)

      const settings = await callService(ctx, () =>
        lib.systemService.getSettings()
      )

      const oldS3Config = settings.agentBackup_s3Config
      const nextS3Config = await s3ConfigInput(oldS3Config)

      const args = UpdateS3ConfigInputSchema.decode({
        s3Config: nextS3Config.s3Config,
        secrets: {
          accessKeyId: nextS3Config.secrets.accessKeyId,
          secretAccessKey: nextS3Config.secrets.secretAccessKey,
        },
      })

      await callService(ctx, () =>
        lib.systemService.updateAgentBackupS3Config(args)
      )

      ctx.logger.info('S3 configuration updated successfully.')
    })
}
