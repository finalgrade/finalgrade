import type { GlobOptions, GlobOptionsWithoutFileTypes } from 'node:fs'
import { glob as nodeGlob } from 'node:fs/promises'
import { ensureArray } from '../helper/ensure-array.js'

export const glob = async (
  pattern: string | string[],
  options?: GlobOptionsWithoutFileTypes | GlobOptions
): Promise<string[]> => {
  if (options?.cwd && ensureArray(pattern).some((p) => p.startsWith('/'))) {
    throw new Error(
      'Glob patterns starting with / are not allowed when cwd is set'
    )
  }

  const items = nodeGlob(pattern, options as any)

  const result: string[] = []

  for await (const item of items) {
    result.push(item as any)
  }

  return result
}
