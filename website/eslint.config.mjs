import { config } from '@repo/eslint-config/react'

/** @type {import("eslint").Linter.Config} */
export default [
  ...config,
  {
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/style.css',
      },
    },
  },
]
