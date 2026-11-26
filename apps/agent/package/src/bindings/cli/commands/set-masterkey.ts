import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { ensureMasterKey } from '../helper/ensure-master-key.js'

export const createSetMasterKeyCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('set-backup-master-key')
    .description('Set the recovery master key for the server agent')
    .action(async () => {
      const { logger } = ctx

      await ensureMasterKey(lib, ctx)
    })
}
