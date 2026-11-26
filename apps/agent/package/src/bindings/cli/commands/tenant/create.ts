import { input, select } from '@inquirer/prompts'
import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { CreateTenantInputSchema } from '#agent/library/services/tenant/dto/input.js'
import { callService } from '../../helper/call-service.js'

export const createTenantCreateCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('create')
    .description('Create a new tenant')
    .action(async () => {
      const grants = await callService(ctx, () =>
        lib.licenseService.getGrants()
      )
      const tenants = await callService(ctx, () => lib.tenantService.list())

      if (grants.maxTenants <= tenants.length) {
        ctx.logger.error(
          `Cannot create a new tenant. Maximum number of tenants (${grants.maxTenants}) reached.`
        )
        process.exit(1)
      }

      const appVersions = await callService(ctx, () =>
        lib.systemService.listAppVersions()
      )

      const appVersion = await select({
        choices: appVersions,
        message: 'Select the app version',
      })

      const displayName = await input({
        message: 'Enter the display name for the tenant',
        required: true,
      })

      const slug = await input({
        message: 'Enter the slug for the tenant',
      })

      await callService(ctx, () =>
        lib.tenantService.create([
          CreateTenantInputSchema.decode({
            appVersion,
            displayName,
            slug,
          }),
        ])
      )

      ctx.logger.info('Tenant created successfully.')
    })
}
