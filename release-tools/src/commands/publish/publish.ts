import { join } from 'node:path'
import {
  AGENT_ROOT_DIR,
  APP_ROOT_DIR,
  REPO_ROOT_DIR,
  STUDIO_ROOT_DIR,
} from '@repo/repo-utils/paths.js'
import { findOnlyFile, runCommand } from '@repo/utils/node'
import { ensureDir } from 'fs-extra/esm'
import { parseGitTag } from '../../helper/git-tag.js'
import { setGithubOutput } from '../../helper/github-ci.js'
import {
  ensureCorrectPackage,
  ensurePackageNotExists,
  ensurePropperReleaseNote,
} from '../../helper/verify.js'
import type { RepoPackage } from '../types.js'

export const publishPackage = async (gitTag: string) => {
  const { packageName, version } = parseGitTag(gitTag)

  const repoPck: RepoPackage = {
    name: packageName,
    rootDir: '',
    version,
  }

  if (packageName === '@finalgrade/app') {
    repoPck.rootDir = APP_ROOT_DIR
  }

  if (packageName === '@finalgrade/agent') {
    repoPck.rootDir = AGENT_ROOT_DIR
  }

  if (packageName === '@finalgrade/studio') {
    repoPck.rootDir = STUDIO_ROOT_DIR
  }

  if (!repoPck.rootDir) {
    throw new Error(`Unknown package name: ${packageName}`)
  }

  await ensureCorrectPackage(repoPck)
  await ensurePropperReleaseNote(repoPck)
  await ensurePackageNotExists(repoPck)

  // build
  if (repoPck.name === '@finalgrade/app') {
    await runCommand({
      args: ['run', 'turbo', 'build:app'],
      command: 'nub',
      keepEnv: true,
      options: {
        cwd: REPO_ROOT_DIR,
      },
    })
  } else if (repoPck.name === '@finalgrade/agent') {
    await runCommand({
      args: ['run', 'turbo', 'build:agent'],
      command: 'nub',
      keepEnv: true,
      options: {
        cwd: REPO_ROOT_DIR,
      },
    })
  } else if (repoPck.name === '@finalgrade/studio') {
    await runCommand({
      args: ['run', 'turbo', 'build:studio'],
      command: 'nub',
      keepEnv: true,
      options: {
        cwd: REPO_ROOT_DIR,
      },
    })
  } else {
    throw new Error(`Unknown app name: ${repoPck.name}`)
  }

  const npmArtifactsDir = join(repoPck.rootDir, 'npm-artifacts')
  await ensureDir(npmArtifactsDir)

  // pack dry run
  await runCommand({
    args: ['pack', '--dry-run'],
    command: 'npm',
    keepEnv: true,
    options: {
      cwd: repoPck.rootDir,
    },
  })

  // pack
  await runCommand({
    args: ['pack', '--pack-destination', npmArtifactsDir],
    command: 'npm',
    keepEnv: true,
    options: {
      cwd: repoPck.rootDir,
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
    repoPck.rootDir,
    'release-notes',
    `${repoPck.version}.md`
  )

  setGithubOutput('release_note_file', releaseNoteFile)
}
