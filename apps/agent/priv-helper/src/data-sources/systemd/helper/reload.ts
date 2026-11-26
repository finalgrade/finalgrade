import { runCommand } from '@repo/utils/node'
import { BIN } from '#priv-helper/library/constant/bin.js'

export const reloadSystemdDaemon = async (): Promise<void> => {
  await runCommand({
    args: ['daemon-reload'],
    command: BIN.systemctl,
  })
}
