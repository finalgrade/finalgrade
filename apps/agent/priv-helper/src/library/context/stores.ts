import type { MaybeArray } from '@repo/utils'
import type { AuditAction } from '../entites/audit/actions.js'
import type { Audit } from '../entites/audit/audit.js'
import type { Backup } from '../entites/backup/backup.js'
import type { AgentSecrets, RootSecrets } from '../entites/secrets/secrets.js'
import type { Settings } from '../entites/settings/settings.js'
import type { Tenant } from '../entites/tenant/tenant.js'
import type { TrustedReleaseManifest } from '../entites/trusted-release-manifest/trusted-release-manifest.js'

export interface StoreContext {
  trustedReleaseManifest: TrustedReleaseManifestStore
  tenants: TenantStore
  settings: SettingsStore
  secrets: {
    root: RootSecretsStore
    agent: AgentSecretsStore
  }
  backups: BackupStore
  audits: AuditStore
}

export interface TenantStore {
  getById: (
    id: Tenant['id'],
    opts?: { includeDeleted?: boolean }
  ) => Promise<Tenant | null>
  getAll: (opts?: { includeDeleted?: boolean }) => Promise<Tenant[]>
  upsert: (input: MaybeArray<Tenant>) => Promise<Tenant[]>
  delete: (id: MaybeArray<Tenant['id']>) => Promise<void>
  purge: (id: MaybeArray<Tenant['id']>) => Promise<void>
}

export interface BackupStore {
  getById: (id: Backup['id']) => Promise<Backup | null>
  getAll: (opts?: {
    tenantId?: Tenant['id']
    createdAtDay?: Date
  }) => Promise<Backup[]>
  create: (input: MaybeArray<Backup>) => Promise<Backup[]>
  delete: (input: MaybeArray<Backup['id']>) => Promise<void>
}

export interface AuditStore {
  getAll: (opts: { limit: number; offset: number }) => Promise<Audit[]>
  create: (input: Omit<Audit, 'id' | 'createdAt'>) => Promise<Audit>
  deleteAfter: (input: {
    actionTypes: AuditAction['type'][]
    date: Date
  }) => Promise<void>
}

export interface SettingsStore {
  get: () => Promise<Settings>
  update: (input: Partial<Settings>) => Promise<Settings>
}

export interface TrustedReleaseManifestStore {
  get: () => Promise<TrustedReleaseManifest | null>
  set: (input: TrustedReleaseManifest) => Promise<void>
}

export interface RootSecretsStore {
  get: () => Promise<RootSecrets | null>
  set: (input: Partial<RootSecrets>) => Promise<RootSecrets>
}

export interface AgentSecretsStore {
  get: () => Promise<AgentSecrets | null>
  set: (input: AgentSecrets) => Promise<AgentSecrets>
}
