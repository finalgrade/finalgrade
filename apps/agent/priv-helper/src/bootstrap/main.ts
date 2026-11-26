#!/usr/bin/env node
import { createHttpClient } from '#priv-helper/data-sources/http-client.js'
import { createLicenseManager } from '#priv-helper/data-sources/license-manager.js'
import { connectToDb } from '#priv-helper/data-sources/store/sqlite/kysely/db.js'
import { SystemContext } from '#priv-helper/library/context/system.js'
import { SystemCheckService } from '#priv-helper/library/services/system-check/system-check-service.js'
import { createCliBinding } from '../bindings/cli/index.js'
import { createAppContracts } from '../data-sources/app-contracts.js'
import { createLoggerContext } from '../data-sources/logger/index.js'
import { createStoreContext } from '../data-sources/store/create-store-context.js'
import { createSystemDProcessManager } from '../data-sources/systemd/index.js'
import { createTenantFs } from '../data-sources/tenant-fs.js'
import type { Context } from '../library/context/index.js'
import { CaddyProxy } from '../library/context/proxy/reverse-proxy.js'
import type { Library } from '../library/services/index.js'
import { SystemService } from '../library/services/system/system-service.js'
import { TenantService } from '../library/services/tenant/tenant-service.js'
import { AgentBackupService } from '../library/services/tenant-backup/agent/agent-backup-service.js'
import { TenantBackupService } from '../library/services/tenant-backup/tenant/tenant-backup-service.js'

if (process.platform !== 'linux') {
  // todo: Debian/Ubuntu
  console.error('This application can only run on Linux.')
  process.exit(1)
}

process.on('SIGINT', () => process.exit(0))
process.on('SIGTERM', () => process.exit(0))
process.env.NODE_ENV = 'production'

const bootstrapCli = async () => {
  const systemCtx = new SystemContext()

  const loggerCtx = await createLoggerContext()

  /**
   * contexts
   */

  const db = await connectToDb()
  const storeContext = await createStoreContext(db)

  const proxy = new CaddyProxy(systemCtx)
  const appContracts = createAppContracts(storeContext)
  const processManager = createSystemDProcessManager(appContracts)
  const httpClient = createHttpClient(systemCtx)
  const tenantFs = createTenantFs()
  const licenseManager = createLicenseManager(appContracts)

  const ctx: Context = {
    appContracts,
    http: httpClient,
    licenseManager,
    processManager,
    proxy,
    store: storeContext,
    system: systemCtx,
    tenantFs,
    ...loggerCtx,
  }

  const tenantService = new TenantService(ctx)
  const systemService = new SystemService(ctx)
  const tenantBackupService = new TenantBackupService(ctx)
  const agentBackupService = new AgentBackupService(ctx)
  const systemCheckService = new SystemCheckService(ctx)

  const lib: Library = {
    agentBackupService,
    systemCheckService,
    systemService,
    tenantBackupService,
    tenantService,
  }

  /**
   * bindings
   */

  await createCliBinding(lib, ctx)
}

bootstrapCli()
