import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { ensureSudo } from '../../helper/ensure-sudo.js'
import { formatAgentBackup } from '../../helper/format-logs.js'

export const createAgentBackupListCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('list')
    .description('List agent backups stored in S3')
    .action(async () => {
      const { logger } = ctx

      ensureSudo(ctx)

      logger.info('Listing agent backups...')

      const backups = await callService(ctx, () =>
        lib.agentBackupService.list()
      )

      if (backups.length === 0) {
        logger.info('No agent backups found.')
        process.exit(0)
      }

      backups.forEach((backup, index) => {
        logger.info(
          `${(index + 1).toString().padStart(2, '0')}. ${formatAgentBackup(backup)}`
        )
      })
    })
}
