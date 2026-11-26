import { defineConfig } from 'tsup'

export default defineConfig({
  bundle: true,
  clean: false,
  entry: {
    cli: 'src/bootstrap/main.ts',
  },
  esbuildOptions: (options) => {
    // bundled CJS deps (e.g. pino) still call require() at runtime for dynamic/builtin loads
    options.banner = {
      ...options.banner,
      js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
    }
    options.define = {
      ...options.define,
      'process.env.NODE_ENV': '"production"',
    }
  },
  // Native addons and packages that read files relative to their own location
  // in node_modules cannot be bundled — they stay external
  external: ['better-sqlite3', 'youch'],
  format: 'esm',
  noExternal: [/^@repo\//],
  outDir: 'dist',
  outExtension: () => ({ js: '.mjs' }),
  platform: 'node',
  sourcemap: false,
  splitting: false,
})
