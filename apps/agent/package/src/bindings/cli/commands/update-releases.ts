import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../helper/call-service.js'
import { ensureSudo } from '../helper/ensure-sudo.js'

export const createUpdateReleasesCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('update-releases')
    .description('Update the agent release manifest')
    .action(async () => {
      const { logger } = ctx

      ensureSudo(ctx)
      logger.info('Updating release manifest...')

      await callService(ctx, () => lib.systemService.updateReleaseManifest())

      logger.info('Release manifest updated successfully.')
    })
}
