import type { Kysely } from 'kysely'
import { createBackupContext } from '#api/data-sources/backup/backup.js'
import { createLicenseContext } from '#api/data-sources/license/index.js'
import { FileStorage } from '#api/data-sources/storage/storage.js'
import type { SqliteDB } from '#api/data-sources/store/sqlite/kysely/db-types.gen.js'
import { createStoreContext } from '#api/data-sources/store/sqlite/stores/index.js'
import type { Context } from '#api/library/context/index.js'
import type { LoggerContext } from '#api/library/context/logger.js'
import { getRequestContext } from '#api/library/context/request-context.js'
import type { SystemContext } from '#api/library/context/system/system-ctx.js'

export const createContext = async ({
  db,
  systemCtx,
  loggerCtx,
}: {
  db: Kysely<SqliteDB>
  loggerCtx: LoggerContext
  systemCtx: SystemContext
}): Promise<Context> => {
  const storeContext = await createStoreContext(db, systemCtx)
  const backupContext = await createBackupContext(systemCtx)
  const licenseContext = await createLicenseContext(systemCtx)

  const storage = new FileStorage({
    buckets: {
      temp: { absolutePath: systemCtx.paths.tempDir },
      uploads: { absolutePath: systemCtx.paths.uploadDir },
    },
  })

  const ctx: Context = {
    getRequestContext,
    storage,
    store: storeContext,
    system: systemCtx,
    ...loggerCtx,
    ...backupContext,
    ...licenseContext,
  }

  return ctx
}
