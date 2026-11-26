import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { ensureMasterKey } from '../../helper/ensure-master-key.js'
import { formatBackup } from '../../helper/format-logs.js'
import { selectTenant } from '../../helper/tenant-selector.js'

export const createBackupCreateCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('create')
    .description('Create a new backup')
    .action(async () => {
      const { logger } = ctx

      await ensureMasterKey(lib, ctx)

      const tenant = await selectTenant(lib)

      logger.info('Creating backup...')

      const backup = await callService(ctx, () =>
        lib.tenantBackupService.create(tenant.id)
      )
      logger.info('Backup created successfully')
      logger.info(formatBackup(backup))
    })
}
