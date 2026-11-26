import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createTenantDeleteCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('delete')
    .description('Delete an existing tenant')
    .action(async () => {
      const { logger } = ctx

      const tenant = await selectTenant(lib)

      logger.info('Deleting tenant...')
      await callService(ctx, () => lib.tenantService.delete([tenant.id]))
      logger.info('Tenant deleted successfully.')
    })
}
