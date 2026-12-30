import { resolve } from 'node:path'
import { config } from '@repo/eslint-config/react'

/** @type {import("eslint").Linter.Config} */
export default [
  ...config,
  {
    settings: {
      'better-tailwindcss': {
        cwd: resolve(import.meta.dirname),
        entryPoint: 'src/style.css',
      },
    },
  },
]
