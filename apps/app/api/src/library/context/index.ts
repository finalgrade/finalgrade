import type { SystemContext } from '#api/library/context/system/system-ctx.js'
import type { BackupContext } from './backup-context.js'
import type { LicenseContext } from './license.js'
import type { LoggerContext } from './logger.js'
import type { RequestContext } from './request-context.js'
import type { StorageContext } from './storage-context.js'
import type { StoreContext } from './stores.js'

export type Context = { store: StoreContext } & StorageContext & {
    system: SystemContext
  } & LoggerContext & {
    getRequestContext: () => RequestContext
  } & BackupContext &
  LicenseContext
