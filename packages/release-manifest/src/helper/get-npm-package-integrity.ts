import { runCommand } from '@repo/utils/node'
import { NPM_PACKAGE_NAME } from '../constants/npm.js'

export const getNpmPackageIntegrity = async (
  version: string
): Promise<string> => {
  const integrity = await runCommand({
    args: ['view', `${NPM_PACKAGE_NAME}@${version}`, 'dist.integrity'],
    command: 'npm',
  })

  return integrity
}
