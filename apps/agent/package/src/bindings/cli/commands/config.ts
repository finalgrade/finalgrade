import { input, number } from '@inquirer/prompts'
import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { UpdateSettingsInputSchema } from '#agent/library/services/system/dto/input.js'
import { callService } from '../helper/call-service.js'
import { ensureSudo } from '../helper/ensure-sudo.js'

export const createConfigCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('config')
    .description('Configure the agent')
    .action(async () => {
      ensureSudo(ctx)

      const { logger } = ctx

      const config = await callService(ctx, () =>
        lib.systemService.getSettings()
      )

      // const controlPanelUrl = await input({
      //   default: config.controlPanelUrl || '',
      //   message: 'Enter the control panel URL:',
      //   required: false,
      // })

      const displayName = await input({
        default: config.displayName || '',
        message: 'Enter the display name of the server:',
        required: false,
      })

      const domain = await input({
        default: config.domain || '',
        message: 'Enter the domain of the server:',
        required: true,
      })

      // const heartbeatIntervalSeconds = await number({
      //   default: config.heartbeatIntervalSeconds,
      //   message: 'Enter the heartbeat interval in seconds:',
      //   required: true,
      // })

      const tenantMaxBackupDays = await number({
        default: config.tenantBackup_maxBackupDays,
        message:
          'Enter the maximum number of days, tenant backups should be kept on the server:',
        required: true,
      })

      const args = UpdateSettingsInputSchema.decode({
        // controlPanelUrl,
        displayName,
        domain,
        // heartbeatIntervalSeconds,
        tenantBackup_maxBackupDays: tenantMaxBackupDays,
      })

      await callService(ctx, () => lib.systemService.updateSettings(args))

      logger.info('Configuration updated successfully.')
    })
}
