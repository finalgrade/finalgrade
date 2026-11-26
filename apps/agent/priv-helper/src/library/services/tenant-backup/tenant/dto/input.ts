import z from 'zod'
import { AgePrivateIdentitySchema } from '#priv-helper/library/helper/age/types.js'
import { BackupIdSchema } from '../../../../entites/backup/backup-id.js'
import { TenantIdSchema } from '../../../../entites/tenant/tenant.js'

export const CreateBackupInputSchema = z.object({
  backupId: BackupIdSchema,
  tenantId: TenantIdSchema,
})

export type CreateBackupInput = z.infer<typeof CreateBackupInputSchema>

export const RestoreBackupInputSchema = z.object({
  backupId: BackupIdSchema,
  // master private identity, needed when the local age keys are lost (disaster recovery)
  privateIdentity: AgePrivateIdentitySchema.optional(),
})

export type RestoreBackupInput = z.infer<typeof RestoreBackupInputSchema>

export const DeleteBackupInputSchema = z.object({
  backupId: BackupIdSchema,
})

export type DeleteBackupInput = z.infer<typeof DeleteBackupInputSchema>
