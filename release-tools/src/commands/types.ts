export type PackageName =
  | '@finalgrade/app'
  | '@finalgrade/agent'
  | '@finalgrade/studio'

export interface RepoPackage {
  rootDir: string
  name: PackageName
  version: string
}
