import { select } from '@inquirer/prompts'
import {
  AGENT_ROOT_DIR,
  APP_ROOT_DIR,
  REPO_ROOT_DIR,
  STUDIO_ROOT_DIR,
} from '@repo/repo-utils/paths.js'
import { runCommand } from '@repo/utils/node'
import { logger } from '../../helper/logger.js'
import { releasePackage } from './release-app.js'

process.on('SIGINT', () => {
  process.exit(0)
})

const main = async () => {
  const gitStatus = await runCommand({
    args: ['status', '--porcelain'],
    command: 'git',
    keepEnv: true,
  })

  // if (gitStatus.trim() !== '') {
  //   logger.error(
  //     'Error: There are uncommitted changes in the repository. Please commit first'
  //   )
  //   process.exit(1)
  // }

  logger.info('running typecheck...')

  await runCommand({
    args: ['run', 'typecheck'],
    command: 'nub',
    keepEnv: true,
    options: {
      cwd: REPO_ROOT_DIR,
    },
  })

  logger.success('typecheck passed')

  const pck = await select({
    choices: [
      { name: 'App', value: '@finalgrade/app' },
      { name: 'Agent', value: '@finalgrade/agent' },
      { name: 'Studio', value: '@finalgrade/studio' },
    ] as const,
    message: 'Select a package to release',
  })

  if (pck === '@finalgrade/app') {
    await releasePackage({
      packageName: pck,
      packageRootDir: APP_ROOT_DIR,
      versionSchema: 'calver',
    })
  } else if (pck === '@finalgrade/agent') {
    await releasePackage({
      packageName: pck,
      packageRootDir: AGENT_ROOT_DIR,
      versionSchema: 'calver',
    })
  } else if (pck === '@finalgrade/studio') {
    await releasePackage({
      packageName: pck,
      packageRootDir: STUDIO_ROOT_DIR,
      versionSchema: 'semver',
    })
  } else {
    throw new Error(`Unknown package: ${pck}`)
  }
}

main().catch((error) => {
  const isInquirerError =
    error instanceof Error && error.name === 'ExitPromptError'

  if (isInquirerError) {
    process.exit(0)
  }

  throw error
})
