import type { PackageName } from '../commands/types.js'

export const createGitTag = (
  packageName: PackageName,
  version: string
): string => {
  const shortName = packageName.split('/')[1]

  const tag = `${shortName}@${version}`

  parseGitTag(tag) // validate tag

  return tag
}

export const parseGitTag = (
  tag: string
): { packageName: PackageName; version: string } => {
  const [shortName, version] = tag.split('@')

  if (!shortName || !version || tag !== `${shortName}@${version}`) {
    throw new Error(`Invalid git tag: ${tag}`)
  }

  if (shortName !== 'app' && shortName !== 'agent' && shortName !== 'studio') {
    throw new Error(`Invalid git tag prefix: ${shortName}`)
  }

  return { packageName: `@finalgrade/${shortName}`, version }
}
