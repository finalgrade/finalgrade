import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import svgrPlugin  from 'vite-plugin-svgr'
import { defineConfig } from 'vite'
import devtoolsJson from 'vite-plugin-devtools-json'

const getManualChunk = (id: string) => {
  const normalizedId = id.replaceAll('\\', '/')

  if (
    normalizedId.includes('/node_modules/@tanstack/react-db/') ||
    normalizedId.includes('/node_modules/@tanstack/db/')
  ) {
    return 'tanstack-db'
  }

  if (
    normalizedId.includes('/packages/api/src/library/services/') &&
    normalizedId.includes('/dto/output.ts')
  ) {
    return 'api-dto'
  }

  return undefined
}

export default defineConfig(() => {
  return {
    build: {
      rolldownOptions: {
        output: {
          manualChunks: getManualChunk,
        },
      },
    },
    optimizeDeps: {
      exclude: ['@repo/document-view'],
    },
    plugins: [
      devtoolsJson(),
      tailwindcss(),
      tanstackRouter({
        autoCodeSplitting: true,
        target: 'react',
      }),
      svgrPlugin(),
      react(),
    ],
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      cors: true,
      host: '0.0.0.0',
      port: 8000,
      proxy: {
        '/api': {
          changeOrigin: true,
          rewrite: (path) => {
            return path.replace(/^\/api/, '/api')
          },
          target: 'http://localhost:3000',
        },
        '/healthz': {
          changeOrigin: true,
          target: 'http://localhost:3000',
        },
      },
    },
  }
})
