import { glob } from '@repo/utils/node'
import { create, extract } from 'tar'

export const dirToTarGzip = async (
  sourceDir: string,
  outFile: string
): Promise<void> => {
  const entries = await glob('*', {
    cwd: sourceDir,
  })

  if (entries.length === 0) {
    console.warn(
      `Warning: No files found in sourceDir: ${sourceDir}. The output tar.gz file will be empty.`
    )
    return
  }

  await create(
    {
      cwd: sourceDir,
      file: outFile,
      gzip: true,
    },
    entries
  )
}

export const untarGzip = async (
  archiveFile: string,
  targetDir: string
): Promise<void> => {
  await extract({
    cwd: targetDir,
    file: archiveFile,
    gzip: true,
  })
}
