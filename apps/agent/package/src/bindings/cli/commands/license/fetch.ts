import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'

export const fetchLicenseCreateCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('fetch')
    .description('Fetch a new license')
    .action(async () => {
      ctx.logger.info('Fetching license...')
      await callService(ctx, () => lib.licenseService.fetch())

      ctx.logger.info('License fetched successfully')
    })
}
