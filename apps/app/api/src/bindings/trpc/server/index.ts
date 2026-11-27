import { serveStatic } from '@hono/node-server/serve-static'
import { trpcServer } from '@hono/trpc-server'
import { Hono } from 'hono'
import { compress } from 'hono/compress'
import { cors } from 'hono/cors'
import { csrf } from 'hono/csrf'
import { secureHeaders } from 'hono/secure-headers'
import { IS_DEV } from '#api/constants/dev.js'
import { UPLOAD_ROUTE } from '#api/constants/routes.js'
import type { LoggerContext } from '#api/library/context/logger.js'
import type { SystemContext } from '#api/library/context/system/system-ctx.js'
import type { Library } from '#api/library/services/index.js'
// biome-ignore lint/correctness/noUnusedImports: prevents typescript error
import type * as _HonoContext from './../../../../node_modules/hono/dist/types/context.d.js'
import { appRouter } from '../router/index.js'
import type { TRPCContext } from '../trpc.js'
import { createBodySizeLimitMiddleware } from './middleware/body-size-middleware.js'
import { createMaintenanceModeMiddleware } from './middleware/maintenance-mode-middleware.js'
import { createRatelimitMiddleware } from './middleware/rate-limit-middleware.js'
import { createSessionMiddleware } from './middleware/session-middleware.js'
import { createAuthRouter } from './router/auth-router.js'
import { createPdfRouter } from './router/pdf-router.js'
import { createUploadRouter } from './router/upload-router.js'
import type { HonoContext } from './types.js'
import { getHttpRequestLib } from './with-http-request.js'

export interface CreateHttpServerBindingProps {
  systemCtx: SystemContext
  logger: LoggerContext['logger']
  baseLib: Library
}

export const createHttpServer = async ({
  systemCtx,
  logger,
  baseLib,
}: CreateHttpServerBindingProps) => {
  // remember: don't ever distinguish between localhost and external requests
  // beacuse a compromised app could make requests to other apps on the same server
  const coreApp = new Hono<HonoContext>()

  coreApp.use((c, next) => {
    c.set('systemCtx', systemCtx)
    return next()
  })

  const rateLimitMiddleware = createRatelimitMiddleware()

  coreApp.use(rateLimitMiddleware)

  if (!IS_DEV) {
    coreApp.use(compress())
  }

  // images on documents cannot be loaded with this turned on
  //app.use(secureHeaders())
  coreApp.use(cors())
  coreApp.use(csrf())

  const app = coreApp
    .get('/healthz', (c) =>
      c.json({
        status: 'ok',
      })
    )
    .get('readyz', async (c) => {
      const isHealthy = await baseLib.systemService.checkHealth()

      if (isHealthy) {
        return c.json({
          status: 'ok',
        })
      }

      return c.json(
        {
          status: 'error',
        },
        503
      )
    })

  // maintenance mode & body size limit middleware
  const maintenanceModeMiddleware = createMaintenanceModeMiddleware()
  const bodyLimitMiddleware = createBodySizeLimitMiddleware()
  app.use('/api/*', bodyLimitMiddleware, maintenanceModeMiddleware)

  // allow cross-origin requests to uploaded files, because they are loaded in iframes (document preview)
  // and need to be able to access them
  app.use('/api/uploads/*', async (c, next) => {
    await next()
    c.header('Cross-Origin-Resource-Policy', 'cross-origin')
  })

  app.use('/fonts/*', async (c, next) => {
    await next()
    c.header('Cross-Origin-Resource-Policy', 'cross-origin')
  })

  // secure headers after the upload route, so that we can allow cross-origin requests to uploaded files, but still have secure headers for the rest of the app
  app.use(secureHeaders())

  const sessionMiddleware = createSessionMiddleware(baseLib)

  app.use(sessionMiddleware)

  // TRPC Server
  app.use(
    '/api/trpc/*',
    trpcServer({
      createContext: async (_opts, c) => {
        const requestLib = await getHttpRequestLib(c, baseLib)

        const trpcContext = { lib: requestLib } satisfies TRPCContext

        return trpcContext
      },
      endpoint: '/api/trpc',
      onError(opts) {
        const { error, type, path, input, ctx, req } = opts
        if (error.code === 'INTERNAL_SERVER_ERROR') {
          logger.error(
            `Internal server error. Type "${type}", Path: "${path}"`,
            error.cause
          )
        }
      },
      router: appRouter,
    })
  )

  // serve uploaded files
  app.use(`${UPLOAD_ROUTE}/*`, serveStatic({ root: systemCtx.paths.uploadDir }))

  // provide app in production
  // and allow access to fonts in development when rendering pdfs
  app.use('/fonts/*', serveStatic({ root: systemCtx.frontendDir }))

  if (!IS_DEV) {
    app.get('/*', serveStatic({ root: systemCtx.frontendDir }))

    // SPA fallback: serve index.html for any route not matched by a static file
    app.get(
      '/*',
      serveStatic({ path: 'index.html', root: systemCtx.frontendDir })
    )
  }

  const mainApp = app
    .route(
      '/api/pdf',
      await createPdfRouter({
        baseLib,
      })
    )
    .route('/api/session', createAuthRouter({ baseLib }))
    .route(
      '/api/uploads',
      createUploadRouter({
        baseLib,
      })
    )

  return { httpApp: mainApp }
}

export type HonoAppType = Awaited<
  ReturnType<typeof createHttpServer>
>['httpApp']
