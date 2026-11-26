import { input, select } from '@inquirer/prompts'
import { isNewerCalVer } from '@repo/utils'
import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { UpdateTenantInputSchema } from '#agent/library/services/tenant/dto/input.js'
import { callService } from '../../helper/call-service.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createTenantUpdateCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('update')
    .description('Update an existing tenant')
    .action(async () => {
      const { logger } = ctx

      const tenant = await selectTenant(lib)

      const displayName = await input({
        default: tenant.displayName,
        message: 'Enter the display name for the tenant',
        required: true,
      })

      const slug = await input({
        default: tenant.slug,
        message: 'Enter the slug for the tenant',
      })

      const appVersions = await callService(ctx, () =>
        lib.systemService.listAppVersions()
      )

      const possibleAppVersions = appVersions.filter(
        (version) =>
          isNewerCalVer(version, tenant.appVersion) ||
          version === tenant.appVersion
      )

      const appVersion = await select({
        choices: possibleAppVersions,
        default: tenant.appVersion,
        message: 'Select the app version',
      })

      await callService(ctx, () =>
        lib.tenantService.update([
          UpdateTenantInputSchema.decode({
            appVersion,
            displayName,
            id: tenant.id,
            slug,
          }),
        ])
      )

      logger.info(`Tenant "${displayName}" updated successfully.`)
    })
}
