import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import mdx from 'fumadocs-mdx/vite'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    mdx(),
    tailwindcss(),
    tanstackStart({
      pages: [
        {
          path: '/docs',
        },
        {
          path: '/api/search',
        },
        {
          path: 'llms-full.txt',
        },
        {
          path: 'llms.txt',
        },
      ],
      // static site
      spa: {
        enabled: true,
        prerender: {
          crawlLinks: true,
          enabled: true,
          outputPath: '/index.html',
        },
      },

      // with a server
      // prerender: {
      //   crawlLinks: true,
      //   enabled: true,
      // },
    }),
    react(),
    nitro(),
  ],
  resolve: {
    alias: {
      tslib: 'tslib/tslib.es6.js',
    },
    tsconfigPaths: true,
  },
  server: {
    port: 3002,
  },
})
