import { runCommand } from '@repo/utils/node'
import type { RepoPackage } from '../commands/types.js'
import { verifyReleaseNote, versionReleaseNotePath } from './release-notes.js'
import { readPackageJson } from './repo.js'

export const ensurePackageNotExists = async (
  pck: RepoPackage
): Promise<void> => {
  const url = `https://registry.npmjs.org/${encodeURIComponent(pck.name)}/${encodeURIComponent(pck.version)}`
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) })

  if (response.status === 404) {
    return
  }

  if (!response.ok) {
    throw new Error(
      `Could not check ${pck.name}@${pck.version} in npm registry: ${response.status} ${response.statusText}`
    )
  }

  throw new Error(
    `Package ${pck.name}@${pck.version} already exists in npm registry`
  )
}

export const ensureCorrectPackage = async (pck: RepoPackage): Promise<void> => {
  const pckJson = await readPackageJson(pck.rootDir)

  if (pckJson.name !== pck.name) {
    throw new Error(
      `Package name ${pckJson.name} does not match the provided app name ${pck.name}`
    )
  }

  if (pckJson.version !== pck.version) {
    throw new Error(
      `Package version ${pckJson.version} does not match the provided version ${pck.version}`
    )
  }
}

export const ensureTagPointsToLastCommit = async (
  tag: string
): Promise<void> => {
  const tagCommit = await runCommand({
    args: ['rev-list', '-n', '1', tag],
    command: 'git',
    options: { env: process.env },
  })

  const lastCommit = await runCommand({
    args: ['rev-parse', 'HEAD'],
    command: 'git',
    options: { env: process.env },
  })

  if (tagCommit.trim() !== lastCommit.trim()) {
    throw new Error(
      `Tag ${tag} does not point to the last commit ${lastCommit.trim()}`
    )
  }
}

export const ensurePropperReleaseNote = async (
  pck: RepoPackage
): Promise<void> => {
  const noteFile = versionReleaseNotePath(pck.rootDir, pck.version)

  await verifyReleaseNote(noteFile)
}
