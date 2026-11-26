import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createTenantStartCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('start')
    .description('Start a tenant service')
    .action(async () => {
      const { logger } = ctx

      const tenant = await selectTenant(lib)

      await callService(ctx, () => lib.tenantService.start([tenant.id]))

      logger.info(`Tenant "${tenant.displayName}" started successfully.`)

      const settings = await lib.systemService.getSettings()

      const url = `https://${tenant.slug}.${settings.domain}`

      logger.info(url)
    })
}
