import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import vm from 'node:vm'
import { build } from 'esbuild'

export async function readReturnedDataFromFile(
  absoluteFilePath: string
): Promise<string> {
  const entryFile = resolve(absoluteFilePath)
  const require = createRequire(entryFile)

  const result = await build({
    bundle: true,
    entryPoints: [entryFile],
    format: 'cjs',
    loader: {
      '.js': 'js',
      '.json': 'json',
      '.jsx': 'jsx',
      '.ts': 'ts',
      '.tsx': 'tsx',
    },
    logLevel: 'silent',
    platform: 'node',
    sourcemap: false,
    target: 'node20',
    write: false,
  })

  const output = result.outputFiles?.[0]
  if (!output) {
    throw new Error(
      `Es konnte kein Build-Output für "${entryFile}" erzeugt werden.`
    )
  }

  const code = output.text

  const module = { exports: {} as any }

  vm.runInNewContext(
    code,
    {
      __dirname: dirname(entryFile),
      __filename: entryFile,
      console,
      exports: module.exports,
      module,
      require,
    },
    {
      filename: entryFile,
    }
  )

  const exported = module.exports?.default ?? module.exports

  try {
    if ('toString' in exported && typeof exported.toString === 'function') {
      return exported.toString()
    }

    return JSON.stringify(exported, null, 2)
  } catch (error) {
    throw new Error(
      `Der Export aus "${entryFile}" ist nicht JSON-serialisierbar: ${
        error instanceof Error ? error.message : String(error)
      }`
    )
  }
}
