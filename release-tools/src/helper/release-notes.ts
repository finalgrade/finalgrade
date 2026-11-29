import { readFile, rename, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { tryCatch } from '@repo/utils'
import { createFile } from 'fs-extra/esm'

const NEXT_RELEASE_NOTE_FILE = 'next.md'

export const nextReleaseNotePath = (packageRootDir: string): string => {
  return join(packageRootDir, 'release-notes', NEXT_RELEASE_NOTE_FILE)
}

export const versionReleaseNotePath = (
  packageRootDir: string,
  version: string
): string => {
  return join(packageRootDir, 'release-notes', `${version}.md`)
}

export const verifyReleaseNote = async (file: string): Promise<void> => {
  const fileExists = await stat(file)
    .then(() => true)
    .catch(() => false)

  if (!fileExists) {
    throw new Error(`Release note file not found: ${file}`)
  }

  const content =
    (await tryCatch(() => readFile(file, 'utf-8'))).value?.trim() || ''

  if (!content) {
    throw new Error(`Release note file is empty: ${file}`)
  }
}

export const archiveReleaseNote = async (
  rootPath: string,
  version: string
): Promise<void> => {
  const releaseNoteFile = nextReleaseNotePath(rootPath)

  await verifyReleaseNote(releaseNoteFile)

  const archiveReleaseNoteFile = versionReleaseNotePath(rootPath, version)

  const archiveFileExists = await stat(archiveReleaseNoteFile)
    .then(() => true)
    .catch(() => false)

  if (archiveFileExists) {
    return
  }

  await rename(releaseNoteFile, archiveReleaseNoteFile)

  await createFile(archiveReleaseNoteFile)
  // Create a new empty next.md file
  await createFile(releaseNoteFile)
}
