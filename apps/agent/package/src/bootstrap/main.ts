#!/usr/bin/env node
import { privelegedHelper } from '@repo/priv-helper/bindings/cli/commands.js'
import { createAppContracts } from '@repo/priv-helper/data-sources/app-contracts.js'
import { createLicenseManager } from '@repo/priv-helper/data-sources/license-manager.js'
import { createLoggerContext } from '@repo/priv-helper/data-sources/logger/index.js'
import { createStoreContext } from '@repo/priv-helper/data-sources/store/create-store-context.js'
import { connectToDb } from '@repo/priv-helper/data-sources/store/sqlite/kysely/db.js'
import { AgentBackupService } from '#agent/library/services/agent-backup/agent-backup-service.js'
import { AuditService } from '#agent/library/services/audit/audit-service.js'
import { LicenseService } from '#agent/library/services/license/license-service.js'
import { SystemService } from '#agent/library/services/system/system-service.js'
import { TenantBackupService } from '#agent/library/services/tenant-backup/tenant-backup-service.js'
import { createCliBinding } from '../bindings/cli/index.js'
import type { Context } from '../library/context/index.js'
import type { Library } from '../library/services/index.js'
import { TenantService } from '../library/services/tenant/tenant-service.js'
import { runTasks } from './run-tasks.js'

if (process.platform !== 'linux') {
  // todo: Debian/Ubuntu
  console.error('This application can only run on Linux.')
  process.exit(1)
}

const bootstrapApp = async (): Promise<void> => {
  const loggerCtx = await createLoggerContext()

  /**
   * contexts
   */
  const db = await connectToDb()
  const storeContext = await createStoreContext(db)
  const appContracts = createAppContracts(storeContext)

  const licenseManager = await createLicenseManager(appContracts)

  const ctx: Context = {
    appContracts,
    licenseManager,
    privilegedHelper: privelegedHelper,
    store: storeContext,
    ...loggerCtx,
  }

  /**
   * Library
   */
  const tenantService = new TenantService(ctx)
  const tenantBackupService = new TenantBackupService(ctx)
  const agentBackupService = new AgentBackupService(ctx)
  const systemService = new SystemService(ctx)
  const auditService = new AuditService(ctx)
  const licenseService = new LicenseService(ctx)

  const lib: Library = {
    agentBackupService,
    auditService,
    licenseService,
    systemService,
    tenantBackupService,
    tenantService,
  }

  /**
   * bindings
   */
  const cli = await createCliBinding(lib, ctx)

  if (process.argv.length === 2) {
    cli.outputHelp()
    return
  }

  // this command is used by the service
  // we hide it from the help output of commander.js
  if (process.argv[2] === 'start') {
    const { logger } = ctx
    logger.info('Starting the server agent...')

    const stopTasks = await runTasks(ctx, lib)

    process.on('SIGINT', async () => {
      logger.info('Stopping the server agent...')
      await stopTasks()
      process.exit(0)
    })

    return
  }

  await cli.parseAsync(process.argv)
}

bootstrapApp()
