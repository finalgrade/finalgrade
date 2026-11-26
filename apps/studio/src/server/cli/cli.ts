#!/usr/bin/env node
import { Command } from 'commander'
import { APP_VERSION } from '../const.js'
import { build } from './commands/build.js'
import { develop } from './commands/develop.js'

const nodeVersion = process.versions.node.split('.')

const MIN_NODE_MAJOR_VERSION = 26

if (Number.parseInt(nodeVersion[0], 10) < MIN_NODE_MAJOR_VERSION) {
  console.log(
    `\nYour Node.js version (${process.versions.node}) is too old to. \nPlease update to version ${MIN_NODE_MAJOR_VERSION} or later!\n`
  )
  process.exit(0)
}

process.env.NODE_ENV = 'production'

process.on('SIGINT', () => process.exit(0))
process.on('SIGTERM', () => process.exit(0))

const program = new Command()
  .name('finalgrade-studio')
  .description('')
  .version(APP_VERSION, '-v, --version', 'display the version number')
  .addCommand(develop, { isDefault: true })
  .addCommand(build)

program.parse()
