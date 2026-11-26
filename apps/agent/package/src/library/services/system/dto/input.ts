import { S3SecretsSchema } from '@repo/priv-helper/library/entites/secrets/s3.js'
import { S3ConfigSchema } from '@repo/priv-helper/library/entites/settings/s3-config.js'
import { SettingsSchema } from '@repo/priv-helper/library/entites/settings/settings.js'
import z from 'zod'

export const UpdateSettingsInputSchema = SettingsSchema.currentSchema.pick({
  controlPanelUrl: true,
  displayName: true,
  domain: true,
  heartbeatIntervalSeconds: true,
  tenantBackup_maxBackupDays: true,
})

export type UpdateSettingsInput = z.infer<typeof UpdateSettingsInputSchema>

export const UpdateS3ConfigInputSchema = z.object({
  s3Config: S3ConfigSchema,
  secrets: S3SecretsSchema,
})

export type UpdateS3ConfigInput = z.infer<typeof UpdateS3ConfigInputSchema>
