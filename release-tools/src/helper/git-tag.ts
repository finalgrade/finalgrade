import type { PackageName } from '../commands/types.js'

export const createGitTag = (
  packageName: PackageName,
  version: string
): string => {
  return `${packageName}@${version}`
}

export const parseGitTag = (
  tag: string
): { packageName: PackageName; version: string } => {
  const [packageName, version] = tag.split('@')

  if (!packageName || !version) {
    throw new Error(`Invalid git tag: ${tag}`)
  }

  if (
    packageName !== '@finalgrade/app' &&
    packageName !== '@finalgrade/agent' &&
    packageName !== '@finalgrade/studio'
  ) {
    throw new Error(`Invalid git tag prefix: ${packageName}`)
  }

  return { packageName, version }
}
