import type { PrivilegedHelper } from '@repo/priv-helper/bindings/cli/commands.js'
import type { AppContracts } from '@repo/priv-helper/library/context/app-contracts.js'
import type { LicenseManager } from '@repo/priv-helper/library/context/license-manager.js'
import type { LoggerContext } from '@repo/priv-helper/library/context/logger.js'
import type { StoreContext } from '@repo/priv-helper/library/context/stores.js'

export type Context = LoggerContext & {
  store: StoreContext
  privilegedHelper: PrivilegedHelper
  licenseManager: LicenseManager
  appContracts: AppContracts
}
