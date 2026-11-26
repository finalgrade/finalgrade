import { copy, ensureDir } from 'fs-extra'
import { defineConfig } from 'tsup'

export default defineConfig([
  // Bundle 1: CLI + dev server (Node.js, no type declarations needed)
  {
    bundle: true,
    clean: true,
    dts: false,
    entry: { cli: 'src/server/cli/cli.ts' },
    format: 'esm',
    noExternal: [/^@repo\//],
    async onSuccess() {
      await ensureDir('dist/src/app')
      await copy('src/app', 'dist/src/app')
      console.log('✓ Frontend source files copied to dist/src/app/')
    },
    outDir: 'dist',
    platform: 'node',
    sourcemap: true,
    splitting: false,
    treeshake: true,
  },

  // Bundle 2: lib.ts — helpers and types for template authors
  // Workspace deps are bundled in; react is left external (peer dep)
  {
    bundle: true,
    dts: {
      compilerOptions: {
        // bug: https://github.com/egoist/tsup/issues/1388
        ignoreDeprecations: '6.0',
      },
    },
    entry: { lib: 'src/app/lib/index.ts' },
    external: ['react', 'react/jsx-runtime'],
    format: 'esm',
    noExternal: [/^@repo\//],
    outDir: 'dist',
    platform: 'neutral',
    sourcemap: true,
    splitting: false,
    treeshake: true,
  },
])
