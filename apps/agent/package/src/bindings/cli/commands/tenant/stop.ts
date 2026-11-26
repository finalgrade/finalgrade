import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createTenantStopCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('stop')
    .description('Stop a tenant service')
    .action(async () => {
      const { logger } = ctx

      const tenant = await selectTenant(lib)

      logger.info('Stopping tenant service...')
      await callService(ctx, () => lib.tenantService.stop([tenant.id]))
      logger.info('Tenant service stopped successfully.')
    })
}
