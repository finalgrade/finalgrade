import { input } from '@inquirer/prompts'
import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'

export const addLicenseCreateCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('add')
    .description('Add a new license')
    .action(async () => {
      const licenseToken = await input({
        message: 'Enter the license token',
        required: true,
      })

      await callService(ctx, () => lib.licenseService.add(licenseToken))

      ctx.logger.info('License added successfully')
    })
}
