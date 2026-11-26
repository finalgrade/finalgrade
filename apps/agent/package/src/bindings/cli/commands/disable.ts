import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../helper/call-service.js'

export const createDisableCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('disable')
    .description('Disable the server agent')
    .action(async () => {
      const { logger } = ctx
      logger.info('Disabling the server agent')

      await callService(ctx, () => lib.systemService.setAgentState('stopped'))

      logger.info('Server agent disabled successfully.')
    })
}
