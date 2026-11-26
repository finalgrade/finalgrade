import { type ServerType, serve } from '@hono/node-server'
import type { Hono } from 'hono'
import { IS_DEV } from '#api/constants/dev.js'
import type { Context } from '#api/library/context/index.js'
import type { HonoContext } from './types.js'

export class HttpServer {
  public server: ServerType | null = null

  public constructor(
    private ctx: Context,
    private honoApp: Hono<HonoContext>
  ) {
    this.honoApp = honoApp
  }

  public async start(port?: number) {
    this.ctx.logger.info('Starting server...')

    if (await this.ctx.system.isMaintenanceModeActive()) {
      throw new Error(
        'Cannot start the server while maintenance mode is active. Please disable maintenance mode before starting the server.'
      )
    }

    try {
      await this.ctx.system.setServerRunning(true)
    } catch {
      throw new Error(
        'Some other process is already running and has locked the server.lock file. Please make sure no other instance of the server is running before starting a new one.'
      )
    }

    const serverPort = port ?? this.ctx.system.port

    this.server = await serve({
      fetch: this.honoApp.fetch,
      hostname: '127.0.0.1', // security: only listen on localhost
      port: serverPort,
    })

    this.ctx.logger.info(`Server started on http://localhost:${serverPort}`)

    if (!IS_DEV) {
      await this.ctx.store.audits.create({
        action: {
          result: {
            type: 'success',
          },
          type: 'server.start',
        },
        actionUserId: null,
        entityId: null,
        entityType: null,
        entrypoint: 'cli',
        ipAddressHash: null,
        layer: 'server',
        userAgentHash: null,
      })
    }
  }

  public async stop() {
    this.ctx.logger.info('Stopping server...')

    if (!this.server) {
      return
    }

    await this.server.close()
    this.server = null

    await this.ctx.system.setServerRunning(false)
    this.ctx.logger.info('Server stopped.')
  }
}
