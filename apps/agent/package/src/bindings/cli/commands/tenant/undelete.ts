import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createTenantRecoverCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('undelete')
    .description('Recover a deleted tenant')
    .action(async () => {
      const { logger } = ctx

      const tenant = await selectTenant(lib, { deleted: true })

      logger.info('Recovering tenant...')
      await callService(ctx, () => lib.tenantService.undelete([tenant.id]))
      logger.info('Tenant recovered successfully.')
    })
}
