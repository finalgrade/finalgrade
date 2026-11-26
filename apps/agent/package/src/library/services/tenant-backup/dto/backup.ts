import { BackupIdSchema } from '@repo/priv-helper/library/entites/backup/backup-id.js'
import { AgeKeyIdSchema } from '@repo/priv-helper/library/entites/secrets/age.js'
import { TenantIdSchema } from '@repo/priv-helper/library/entites/tenant/tenant.js'
import { CalVerSchema, VersionedSchema } from '@repo/utils'
import z from 'zod'

export const S3BackupSchema = new VersionedSchema(
  'v1',
  z.object({
    appVersion: CalVerSchema,
    createdAt: z.iso.datetime(),
    encryptedWith: z.literal('age-v2'),
    id: BackupIdSchema,
    keyId: AgeKeyIdSchema,
    tenantId: TenantIdSchema,
  })
)

export type S3Backup = z.infer<typeof S3BackupSchema.currentSchema>
