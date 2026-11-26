import { Command } from 'commander'
import { APP_EXIT_CODES } from '#api/constants/process.js'
import type { Context } from '#api/library/context/index.js'
import type { Library } from '#api/library/services/index.js'
import { createControlCommand } from './commands/control.js'

const nodeVersion = process.versions.node.split('.')

const MIN_NODE_MAJOR_VERSION = 26

if (Number.parseInt(nodeVersion[0], 10) < MIN_NODE_MAJOR_VERSION) {
  console.log(
    `\nYour Node.js version (${process.versions.node}) is too old to. \nPlease update to version ${MIN_NODE_MAJOR_VERSION} or later!\n`
  )
  process.exit(APP_EXIT_CODES.DO_NOT_RESTART)
}

export const createCliBinding = (lib: Library, ctx: Context): Command => {
  process.on('SIGINT', () => process.exit(APP_EXIT_CODES.OK))
  process.on('SIGTERM', () => process.exit(APP_EXIT_CODES.OK))

  const { logger } = ctx

  const controlCommand = createControlCommand(lib, ctx)

  const program = new Command()
    .name('finalgrade')
    .description('finalgrade cli')
    .version(
      ctx.system.appVersion,
      '-v, --version',
      'display the version number'
    )
    .addCommand(controlCommand)

  return program
}
