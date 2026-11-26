import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../../helper/call-service.js'
import { ensureMasterKey } from '../../helper/ensure-master-key.js'

export const createGenerateTenantBackupAgeKeysCommand = (
  lib: Library,
  ctx: Context
) => {
  return new Command()
    .command('generate-age-keys')
    .description('Generate age keys for backup')
    .action(async () => {
      const { logger } = ctx

      const masterKeyGenerated = await ensureMasterKey(lib, ctx)

      // If the master key was generated,
      // a fresh pair of age keys will be generated automatically, so we can skip the next step
      if (masterKeyGenerated === false) {
        await callService(ctx, () =>
          lib.systemService.generateTenantBackupAgeKeys()
        )
      }

      logger.info('Age keys generated successfully')
    })
}
