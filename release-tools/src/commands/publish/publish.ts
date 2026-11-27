import { join } from 'node:path'
import { REPO_ROOT_DIR } from '@repo/repo-utils/paths.js'
import { findOnlyFile, runCommand } from '@repo/utils/node'
import { ensureDir } from 'fs-extra/esm'
import { setGithubOutput } from '../../helper/github-ci.js'
import type { RepoPackage } from '../types.js'

export const publishPackage = async (pck: RepoPackage) => {
  // build
  if (pck.name === '@finalgrade/app') {
    await runCommand({
      args: ['turbo', 'run', 'build:app'],
      command: 'nubx',
      keepEnv: true,
      options: {
        cwd: REPO_ROOT_DIR,
      },
    })
  } else if (pck.name === '@finalgrade/agent') {
    await runCommand({
      args: ['turbo', 'run', 'build:agent'],
      command: 'nubx',
      keepEnv: true,
      options: {
        cwd: REPO_ROOT_DIR,
      },
    })
  } else if (pck.name === '@finalgrade/studio') {
    await runCommand({
      args: ['turbo', 'run', 'build:studio'],
      command: 'nubx',
      keepEnv: true,
      options: {
        cwd: REPO_ROOT_DIR,
        env: process.env,
      },
    })
  } else {
    throw new Error(`Unknown app name: ${pck.name}`)
  }

  const npmArtifactsDir = join(pck.rootDir, 'npm-artifacts')
  await ensureDir(npmArtifactsDir)

  // pack dry run
  await runCommand({
    args: ['pack', '--dry-run'],
    command: 'npm',
    keepEnv: true,
    options: {
      cwd: pck.rootDir,
    },
  })

  // pack
  await runCommand({
    args: ['pack', '--pack-destination', npmArtifactsDir],
    command: 'npm',
    keepEnv: true,
    options: {
      cwd: pck.rootDir,
    },
  })

  const tarballFile = await findOnlyFile(npmArtifactsDir)

  if (!tarballFile) {
    throw new Error(`No tarball file found in ${npmArtifactsDir}`)
  }

  const tarballFilePath = join(npmArtifactsDir, tarballFile)

  // publish
  await runCommand({
    args: ['publish', tarballFilePath, '--access', 'public'],
    command: 'npm',
    keepEnv: true,
    options: {
      cwd: npmArtifactsDir,
    },
  })

  const releaseNoteFile = join(
    pck.rootDir,
    'release-notes',
    `${pck.version}.md`
  )

  setGithubOutput('release_note_file', releaseNoteFile)
}
