import { input } from '@inquirer/prompts'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from './call-service.js'

export const ensureMasterKey = async (
  lib: Library,
  ctx: Context
): Promise<boolean> => {
  const { logger } = ctx

  const hasMasterPublicRecipient = await callService(ctx, () =>
    lib.tenantBackupService.hasMasterPublicRecipient()
  )

  if (hasMasterPublicRecipient) {
    return false
  }

  logger.warn(
    [
      'DISASTER RECOVERY MASTER KEY REQUIRED',
      '',
      'Generate an age key pair outside this server, for example at: https://finalgrade.de/age',
      'The private identity is your master recovery key.',
      'Without it, encrypted backups CANNOT be restored.',
      'The private identity is not stored on this server and cannot be recovered.',
      '',
      'Store the private identity securely in multiple separate locations.',
      'Keep at least one printed copy with a QR code in a secure physical location.',
      '',
      'Enter only the public age recipient below:',
    ].join('\n')
  )

  const publicRecipient = await input({
    message: 'public age recipient: ',
    required: true,
  })

  await lib.tenantBackupService.setMasterPublicRecipient(publicRecipient)

  logger.info(
    'Public master recipient saved. Encrypted backups can now be created. Verify that the private master key is securely backed up before relying on disaster recovery.'
  )

  return true
}
