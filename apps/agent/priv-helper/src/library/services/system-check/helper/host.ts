import { access, constants } from 'node:fs/promises'
import os from 'node:os'

export const getMissingExecutables = async (
  paths: string[]
): Promise<string[]> => {
  const results = await Promise.all(
    paths.map(async (path) => ({
      isExecutable: await access(path, constants.X_OK).then(
        () => true,
        () => false
      ),
      path,
    }))
  )

  return results.filter((r) => !r.isExecutable).map((r) => r.path)
}

export const getMemoryInfo = (): {
  totalBytes: number
  freeBytes: number
  usedBytes: number
  usedPercent: number
} => {
  const totalBytes = os.totalmem()
  const freeBytes = os.freemem()
  const usedBytes = totalBytes - freeBytes
  const usedPercent = totalBytes === 0 ? 0 : (usedBytes / totalBytes) * 100

  return {
    freeBytes,
    totalBytes,
    usedBytes,
    usedPercent,
  }
}
