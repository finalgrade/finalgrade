import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../helper/call-service.js'
import { ensureSudo } from '../helper/ensure-sudo.js'

export const createSetupCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('setup')
    .description('Setup the server agent')
    .action(async () => {
      ensureSudo(ctx)
      await callService(ctx, () => lib.systemService.setup())
      ctx.logger.info('Server agent setup completed successfully.')
    })
}
