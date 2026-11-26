import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tryCatch } from '@repo/utils'
import type { Config as SvgrConfig } from '@svgr/core'
import * as esbuild from 'esbuild'
import svgr from 'esbuild-plugin-svgr'

export const SVGR_OPTIONS: SvgrConfig = {
  dimensions: false,
  jsxRuntime: 'automatic',
}

export const bundleTemplatePageWithoutReact = async ({
  pageFile,
  templateRootDir,
}: {
  pageFile: string
  templateRootDir: string
}): Promise<string | null> => {
  const file = join(templateRootDir, pageFile)

  const content = await tryCatch(() => readFile(file, 'utf-8'))

  if (content.error) {
    throw new Error(
      `Error reading template page file ${file}: ${content.error.message}`
    )
  }

  // const result = await esbuild.build({
  //   bundle: true,
  //   //external: ['react', 'react/jsx-runtime'],
  //   format: 'esm',
  //   platform: 'browser',
  //   plugins: [svgr(SVGR_OPTIONS)],
  //   stdin: {
  //     contents: content.value,
  //     loader: 'tsx',
  //     resolveDir: templateRootDir,
  //     sourcefile: 'Component.tsx',
  //   },
  //   write: false,
  // })

  const result = await esbuild.build({
    bundle: true,
    external: ['react', 'react/jsx-runtime'],
    format: 'esm',
    //jsx: 'automatic',
    //jsxImportSource: 'react',
    platform: 'browser',
    plugins: [svgr(SVGR_OPTIONS)],
    stdin: {
      contents: content.value,
      loader: 'tsx',
      resolveDir: templateRootDir,
      sourcefile: 'Component.tsx',
    },
    write: false,
  })

  return result.outputFiles[0]?.text || null
}
