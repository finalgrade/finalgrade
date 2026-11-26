import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../helper/call-service.js'

export const createEnableCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('enable')
    .description('Enable the server agent')
    .action(async () => {
      const { logger } = ctx
      logger.info('Enabling the server agent')
      await callService(ctx, () => lib.systemService.setAgentState('running'))
      logger.info('Server agent enabled successfully.')
    })
}
