import type { CalVer } from '@repo/utils'
import type { AgeKeyId } from '../secrets/age.js'
import type { TenantId } from '../tenant/tenant.js'
import type { BackupId } from './backup-id.js'

export interface Backup {
  createdAt: Date
  encryptedWith: 'age-v2'
  id: BackupId
  keyId: AgeKeyId
  tenantId: TenantId
  appVersion: CalVer
}
