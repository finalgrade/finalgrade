import type { AppContract } from '@repo/app-contracts/app-contract.js'
import type { CalVer } from '@repo/utils'

export interface AppContracts {
  get: (appVersion: CalVer) => Promise<AppContract>
}
