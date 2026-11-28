import { input } from '@inquirer/prompts'
import { APP_ROOT_DIR, REPO_ROOT_DIR } from '@repo/repo-utils/paths.js'
import { CalVerSchema, createNextCalVer, tryCatch } from '@repo/utils'
import { runCommand } from '@repo/utils/node'
import { createGitTag } from '../../helper/git-tag.js'
import { logger } from '../../helper/logger.js'
import { archiveReleaseNote } from '../../helper/release-notes.js'
import { readPackageJson, updatePackageJsonVersion } from '../../helper/repo.js'
import type { PackageName } from '../types.js'

export const releaseAppCommand = async () => {
  const { version: currentVersion, name } = await readPackageJson(APP_ROOT_DIR)

  logger.info('package name:', name)
  logger.info('current version:', currentVersion)

  const nextVersion = await input({
    default: createNextCalVer(CalVerSchema.parse(currentVersion)),
    message: 'Enter the next version',
    required: true,
  })

  const result = await tryCatch(() =>
    archiveReleaseNote(APP_ROOT_DIR, nextVersion)
  )

  if (result.error) {
    logger.error('Failed to archive release note:', result.error.message)
    process.exit(1)
  }

  await updatePackageJsonVersion(APP_ROOT_DIR, nextVersion)

  /* Create a new commit
   * and tag for the release
   */

  await runCommand({
    args: ['add', '.'],
    command: 'git',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  await runCommand({
    args: ['commit', '-m', `release(${name}): ${nextVersion}`],
    command: 'git',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  const tagName = createGitTag('@finalgrade/app', nextVersion)

  await runCommand({
    args: ['tag', '-a', tagName, '-m', `${name} ${nextVersion}`],
    command: 'git',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  await runCommand({
    args: ['push', 'origin', tagName],
    command: 'git',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  logger.success('tagged new version:', tagName)
}

interface ReleaseAppOptions {
  packageRootDir: string
  packageName: PackageName
  versionSchema: 'calver' | 'semver'
}

export const releasePackage = async ({
  packageRootDir,
  packageName,
  versionSchema,
}: ReleaseAppOptions) => {
  const { version: currentVersion, name } =
    await readPackageJson(packageRootDir)

  if (packageName !== name) {
    logger.error(
      `Package name mismatch: expected ${packageName}, but found ${name}`
    )
    process.exit(1)
  }

  logger.info('package name:', packageName)
  logger.info('current version:', currentVersion)

  const nextVersion = await input({
    default:
      versionSchema === 'calver'
        ? createNextCalVer(CalVerSchema.parse(currentVersion))
        : '',
    message: 'Enter the next version',
    required: true,
  })

  if (versionSchema === 'calver') {
    const result = CalVerSchema.safeParse(nextVersion)

    if (!result.success) {
      logger.error('Invalid version format:', result.error.message)
      process.exit(1)
    }
  }

  const result = await tryCatch(() =>
    archiveReleaseNote(packageRootDir, nextVersion)
  )

  if (result.error) {
    logger.error('Failed to archive release note:', result.error.message)
    process.exit(1)
  }

  await updatePackageJsonVersion(packageRootDir, nextVersion)

  /* Create a new commit
   * and tag for the release
   */

  await runCommand({
    args: ['add', '.'],
    command: 'git',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  await runCommand({
    args: ['commit', '-m', `release(${packageName}): ${nextVersion}`],
    command: 'git',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  const tagName = createGitTag(packageName, nextVersion)

  await runCommand({
    args: ['tag', '-a', tagName, '-m', `${packageName} ${nextVersion}`],
    command: 'git',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  await runCommand({
    args: ['push', 'origin', tagName],
    command: 'git',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  logger.success('tagged new version:', tagName)
}
