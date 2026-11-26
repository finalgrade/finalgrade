import type { StoreContext } from '../../library/context/stores.js'
import {
  createAgentSecretsStore,
  createRootSecretsStore,
} from './files/secrets.js'
import { createSettingsStore } from './files/settings.js'
import { createTrustedReleaseManifestStore } from './files/trusted-release-manifest.js'
import type { KyselyDbConnection } from './sqlite/kysely/db.js'
import { createAuditStore } from './sqlite/stores/audit-store.js'
import { createBackupStore } from './sqlite/stores/backup-store.js'
import { createTenantStore } from './sqlite/stores/tenant-store.js'

export const createStoreContext = async (
  db: KyselyDbConnection
): Promise<StoreContext> => {
  const settingsStore = await createSettingsStore()
  const trustedReleaseManifestStore = await createTrustedReleaseManifestStore()
  const agentSecretsStore = await createAgentSecretsStore()
  const rootSecretsStore = await createRootSecretsStore()

  const tenantStore = await createTenantStore(db)
  const auditStore = await createAuditStore(db)
  const backupStore = await createBackupStore(db)

  return {
    audits: auditStore,
    backups: backupStore,
    secrets: {
      agent: agentSecretsStore,
      root: rootSecretsStore,
    },
    settings: settingsStore,
    tenants: tenantStore,
    trustedReleaseManifest: trustedReleaseManifestStore,
  }
}
