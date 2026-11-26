import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { ensureMasterKey } from '../../helper/ensure-master-key.js'
import { ensureSudo } from '../../helper/ensure-sudo.js'
import { formatAgentBackup } from '../../helper/format-logs.js'

export const createAgentBackupCreateCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('create')
    .description('Create a new agent backup and upload it to S3')
    .action(async () => {
      const { logger } = ctx

      ensureSudo(ctx)

      await ensureMasterKey(lib, ctx)

      logger.info('Creating agent backup...')

      const result = await callService(ctx, () =>
        lib.agentBackupService.create()
      )

      logger.info('Agent backup created successfully')
      logger.info(formatAgentBackup(result))
    })
}
