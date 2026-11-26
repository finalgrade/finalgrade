import { Command } from 'commander'
import { runStudio } from '../../dev-server/index.js'

export const develop = new Command()
  .name('develop')
  .option('-p, --port <number>', 'port to run the dev server on', '3001')
  .description('start studio')
  .action(async (options, command) => {
    console.log('starting server...')

    const port = Number.parseInt(options.port, 10)

    const CWD = process.cwd()

    const server = await runStudio({
      cwd: CWD,
      port,
    })

    await server.start()

    console.log(`server startet http://localhost:${port}`)
  })
