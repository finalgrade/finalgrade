import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { ServerType } from '@hono/node-server'
import { STUDIO_ROOT_DIR } from '@repo/repo-utils/paths.js'
import react from '@vitejs/plugin-react'
import express from 'express'
import { createServer as createViteServer } from 'vite'
import svgr from 'vite-plugin-svgr'
import { SVGR_OPTIONS } from './build-template/bundle.js'
import { templatesPlugin } from './template-plugin/index.js'

// Resolve the studio root at runtime — works both during development and after npm install:
//   Dev:  this file lives at src/server/dev-server/ → three levels up = studio root
//   Prod: bundled into dist/cli.js → import.meta.dirname = dist/
//         frontend was copied to dist/src/app/ by the tsup onSuccess step

const ROOT_DIR = existsSync(join(STUDIO_ROOT_DIR, 'src', 'app'))
  ? STUDIO_ROOT_DIR
  : import.meta.dirname

const STUDIO_LIB = join(ROOT_DIR, 'src', 'app', 'lib', 'index.js')
const STUDIO_PUBLIC_DIR = join(ROOT_DIR, 'public')

export interface DevServer {
  start: () => Promise<void>
  close: () => void
}

export const createDevServer = async ({
  cwd,
  port,
}: {
  cwd: string
  port: number
}): Promise<DevServer> => {
  const app = express()

  const viteServer = await createViteServer({
    appType: 'custom',

    plugins: [
      react(),
      svgr({
        svgrOptions: SVGR_OPTIONS,
      }),
      templatesPlugin({
        cwd,
      }),
    ],
    publicDir: STUDIO_PUBLIC_DIR,

    resolve: {
      alias: {
        'finalgrade/studio': STUDIO_LIB,
      },
    },
    root: ROOT_DIR,

    server: {
      fs: {
        allow: [ROOT_DIR, cwd],
      },
      middlewareMode: true,
    },
  })

  app.use(viteServer.middlewares)

  app.get('/', async (req, res) => {
    const html = await viteServer.transformIndexHtml(
      req.path,
      `
      <!doctype html>
      <html>
        <head>
          <title>FinalGrade Studio</title>
        </head>
        <body>
          <div id="root"></div>
              <script type="module">
              import RefreshRuntime from 'http://localhost:${port}/@react-refresh'

              RefreshRuntime.injectIntoGlobalHook(window)
              window.$RefreshReg$ = () => {}
              window.$RefreshSig$ = () => (type) => type
              window.__vite_plugin_react_preamble_installed__ = true
            </script>
          <script type="module" src="/src/app/main.tsx"></script>
        </body>
      </html>
    `
    )

    return res.send(html)
  })

  let server: ServerType | null = null

  const devServer: DevServer = {
    close: async () => {
      await server?.close()
    },
    start: async () => {
      server = await app.listen(port)
    },
  }

  return devServer
}
