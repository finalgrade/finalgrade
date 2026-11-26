import {
  type Brand,
  NameSchema,
  NanoIdSchema,
  VersionedSchema,
} from '@repo/utils'
import z from 'zod'
import { S3ConfigSchema } from './s3-config.js'

export type ServerId = Brand<string, 'ServerId'>
export const ServerIdSchema = NanoIdSchema.transform((id) => id as ServerId)

const HostnameSchema = z
  .string()
  .regex(/^[a-zA-Z0-9.-]+$/)
  .refine((hostname) => {
    const url = new URL(`http://${hostname}`)
    return url.hostname === hostname
  }, 'Invalid hostname')

const RawSettingsSchema = z.object({
  agentBackup_s3Config: S3ConfigSchema.nullable(),
  controlPanelUrl: z.url().nullable(),
  desiredState: z.enum(['running', 'stopped']),
  displayName: NameSchema,
  domain: HostnameSchema,
  heartbeatIntervalSeconds: z.number(),
  masterPublicAgeRecipient: z.string().nullable(),
  serverId: ServerIdSchema,

  tenantBackup_maxBackupDays: z.number().int().min(1),
  tenantBackup_s3Config: S3ConfigSchema.nullable(),
  tenantDeletionGracePeriodSeconds: z.number().int().positive(),
})

export type Settings = z.infer<typeof RawSettingsSchema>

export const SettingsSchema = new VersionedSchema(
  'v1',
  RawSettingsSchema.partial()
)

export const DEFAULT_SETTINGS: Settings = {
  agentBackup_s3Config: null,
  controlPanelUrl: null,
  desiredState: 'stopped',
  displayName: '',
  domain: 'localhost',
  heartbeatIntervalSeconds: 30,
  masterPublicAgeRecipient: null,
  serverId: '' as ServerId,
  tenantBackup_maxBackupDays: 10,
  tenantBackup_s3Config: null,
  tenantDeletionGracePeriodSeconds: 30 * 24 * 60 * 60, // 30 days
}
