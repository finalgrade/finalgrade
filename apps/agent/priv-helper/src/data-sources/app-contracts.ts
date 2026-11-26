import {
  getAppContractById,
  LATEST_APP_CONTRACT,
} from '@repo/app-contracts/index.js'
import { IS_DEV } from '../library/constant/dev.js'
import type { AppContracts } from '../library/context/app-contracts.js'
import type { StoreContext } from '../library/context/stores.js'

export const createAppContracts = (store: StoreContext): AppContracts => ({
  get: async (appVersion) => {
    // there is no signed release manifest in dev
    if (IS_DEV) {
      return LATEST_APP_CONTRACT
    }

    const manifest = await store.trustedReleaseManifest.get()

    const release = manifest?.manifest.releases.find(
      (version) => version.version === appVersion
    )

    if (!release) {
      throw new Error(
        `Version ${appVersion} not found in trusted release manifest`
      )
    }

    return getAppContractById(release.appContractId)
  },
})
