import { defineConfig } from 'tsup'
import cliPkg from '../package.json'

export default defineConfig({
  clean: false,
  entry: ['src/cli.ts'],
  esbuildOptions: (options) => {
    // import.meta is unavailable in CJS output — replace with CJS equivalents
    options.define = {
      ...options.define,
      'import.meta.dirname': '__dirname',
      'import.meta.filename': '__filename',
      // createRequire accepts an absolute path — __filename works in CJS
      'import.meta.url': '__filename',
      // Inject CLI package version so the API can report it without file I/O
      'process.env.APP_VERSION': JSON.stringify(cliPkg.version),
      // CLI always runs in production; hardcoding avoids ESM hoisting race
      // where IS_DEV is evaluated before cli.ts sets NODE_ENV
      'process.env.NODE_ENV': '"production"',
    }
  },
  // Native addons and packages that read files relative to their own location
  // in node_modules cannot be bundled — they stay external
  external: [
    'argon2',
    'better-sqlite3',
    'sharp',
    'puppeteer',
    'jsdom',
    'css-tree',
    'fontkit',
    'open'
  ],
  format: 'cjs',
  noExternal: [/^@repo\//],
  outExtension: () => ({ js: '.cjs' }),
  platform: 'node',
  sourcemap: false,
  splitting: false,
})
