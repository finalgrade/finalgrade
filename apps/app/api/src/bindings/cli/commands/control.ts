import { Command } from 'commander'
import { APP_CONTRACT } from '#api/constants/app-contract.js'
import type { Context } from '#api/library/context/index.js'
import type { Library } from '#api/library/services/index.js'

export const createControlCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .name('control')
    .description('api for server-agent')
    .argument('<json>', 'input data in json format')
    .action(async (input) => {
      const parsedInput = APP_CONTRACT.controlInputSchema.parse(
        JSON.parse(input)
      )

      if (parsedInput.type === 'create-backup') {
        await lib.backupService.create()
      }

      if (parsedInput.type === 'restore-backup') {
        await lib.backupService.restore()
      }
    })
}
