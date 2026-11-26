import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../helper/call-service.js'

export const createCheckCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('check')
    .description('Check the system')
    .action(async () => {
      const { logger } = ctx
      logger.info('Checking the system...')

      await callService(ctx, () => lib.systemService.checkSystem())
    })
}
