import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../helper/call-service.js'
import { ensureSudo } from '../helper/ensure-sudo.js'

export const createUpdateTenantAppsToLatestVersionCommand = (
  lib: Library,
  ctx: Context
) => {
  return new Command()
    .command('update')
    .description('Update an existing tenant')
    .action(async () => {
      ensureSudo(ctx)
      await callService(ctx, () => lib.systemService.updateReleaseManifest())

      await callService(ctx, () =>
        lib.tenantService.updateAppsToLatestVersion()
      )

      ctx.logger.info('Tenant apps updated to the latest version successfully.')
    })
}
