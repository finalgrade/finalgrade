#!/usr/bin/env node
import type { ServerType as HonoServerType } from '@hono/node-server'
import { tryCatch } from '@repo/utils'
import { Command } from 'commander'
import { HttpServer } from '#api/bindings/trpc/server/http-server.js'
import { createHttpServer } from '#api/bindings/trpc/server/index.js'
import { createLibrary } from '#api/bootstrap/create-lib.js'
import { IS_DEV } from '#api/constants/dev.js'
import { APP_EXIT_CODES } from '#api/constants/process.js'
import { createLoggerContext } from '#api/data-sources/logger/index.js'
import { connectToDb } from '#api/data-sources/store/sqlite/kysely/db.js'
import { runMigrations } from '#api/data-sources/store/sqlite/migrations/run.js'
import { withAccessControl } from '#api/library/auth/with-access-control.js'
import {
  getRequestContext,
  withRequestContext,
} from '#api/library/context/request-context.js'
import { SystemContext } from '#api/library/context/system/system-ctx.js'
import { createCliBinding } from '../bindings/cli/index.js'
import { createConfig } from './config.js'
import { createContext } from './create-ctx.js'

export type ServerType = HonoServerType

export interface App {
  httpServer: HttpServer
  startCli: () => Promise<void>
}

export interface BootstrapAppOptions {
  frontendDir?: string
  builtInTemplatesDir?: string
}

export const bootstrapApp = async ({
  frontendDir,
  builtInTemplatesDir,
}: BootstrapAppOptions): Promise<App> => {
  const systemConfig = await createConfig()

  const systemCtx = new SystemContext({
    builtInTemplatesDir,
    config: systemConfig,
    frontendDir,
  })

  const loggerCtx = await createLoggerContext(systemCtx)

  const { logger } = loggerCtx

  logger.info('running migrations ...')

  const migrationResult = await tryCatch(() =>
    runMigrations(systemCtx.paths.databaseFile)
  )

  if (migrationResult.error) {
    logger.error(`Failed to run migrations: ${migrationResult.error.message}`)
    process.exit(APP_EXIT_CODES.DO_NOT_RESTART) // no restart, to avoid infinite loop
  }

  console.log('Migrations complete.')

  console.log('Connecting to database ...')
  const db = await connectToDb(systemCtx.paths.databaseFile)
  logger.info('database is ready')

  systemCtx.events.on('closeDatabase', async (next) => {
    logger.info('closing database ...')
    await db.destroy()
    next()
  })

  /**
   * contexts
   */

  const ctx = await createContext({
    db,
    loggerCtx,
    systemCtx,
  })

  const baseLib = await createLibrary(ctx)

  await baseLib.systemService.checkHealth()

  const cliLib = await withRequestContext(
    {
      entrypoint: 'cli',
      service: null,
    },
    async () => {
      const requestCtx = getRequestContext()
      return withAccessControl(baseLib, requestCtx)
    }
  )

  await cliLib.snapshotService.finalizePendingRestore()

  /**
   * services
   */

  if (IS_DEV) {
    const templates = await ctx.store.templates.getAll()
    if (templates.length === 0) {
      logger.info('No templates found, refreshing template list...')
      await cliLib.templateService.refreshTemplateList()
    }
  }

  if (!IS_DEV) {
    logger.info('Refreshing template list...')
    await cliLib.templateService.refreshTemplateList()
  }

  /**
   * bindings
   */
  const server = await createHttpServer({
    baseLib,
    logger,
    systemCtx,
  })
  const httpServer = new HttpServer(ctx, server.httpApp)

  systemCtx.events.on('shutdown', async (next) => {
    logger.info('stopping server ...')
    await httpServer.stop()

    next()
  })

  const cli = await createCliBinding(cliLib, ctx)

  // command can be used to start the app without the agent,
  // e.g. for product testing
  const startCommand = new Command()
    .name('start')
    .option('-p, --port <number>', 'port to run the server on', '3000')
    .option('-o, --open', 'open the app in the default browser', false)
    .description('start server')
    .action(async (options) => {
      const port = Number.parseInt(options.port, 10)

      await httpServer.start(port)

      if (options.open) {
        const { default: open } = await import('open')
        await open(`http://localhost:${port}`)
      }
    })

  cli.addCommand(startCommand, { isDefault: true })

  return {
    httpServer,
    startCli: async () => {
      await cli.parseAsync(process.argv)
    },
  }
}
