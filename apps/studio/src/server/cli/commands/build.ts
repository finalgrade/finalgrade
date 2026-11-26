import { Command } from 'commander'
import { buildTemplates } from '../../dev-server/build-template/index.js'

export const build = new Command()
  .name('build')
  .description('build templates')
  .action(async (options, command) => {
    const CWD = process.cwd()

    await buildTemplates({
      cwd: CWD,
    })

    console.log('Templates build completed successfully.')
  })
