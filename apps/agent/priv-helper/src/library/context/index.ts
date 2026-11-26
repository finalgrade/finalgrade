import type { AppContracts } from './app-contracts.js'
import type { HttpClient } from './http.js'
import type { LicenseManager } from './license-manager.js'
import type { LoggerContext } from './logger.js'
import type { ProcessManager } from './process-manager.js'
import type { CaddyProxy } from './proxy/reverse-proxy.js'
import type { StoreContext } from './stores.js'
import type { SystemContext } from './system.js'
import type { TenantFs } from './tenant-fs.js'

export type Context = LoggerContext & {
  appContracts: AppContracts
  store: StoreContext
  system: SystemContext
  proxy: CaddyProxy
  processManager: ProcessManager
  http: HttpClient
  tenantFs: TenantFs
  licenseManager: LicenseManager
}
