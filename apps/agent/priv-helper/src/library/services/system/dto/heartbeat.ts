import { CalVerSchema, NameSchema } from '@repo/utils'
import z from 'zod'
import {
  SchoolIdSchema,
  TenantDesiredStateSchema,
} from '#priv-helper/library/entites/tenant/tenant.js'
import { ServiceStateSchema } from '#priv-helper/library/entites/tenant/tenant-service-status.js'

export const HeartBeatDataSchema = z.object({
  disk: z.object({
    free: z.number(),
    total: z.number(),
  }),

  schemaVersion: z.literal(1),
  sendAt: z.iso.datetime(),
  serverId: z.string(),

  tenants: z.array(
    z.object({
      appVersion: CalVerSchema,
      createdAt: z.iso.datetime(),
      deletedAt: z.iso.datetime().nullable(),
      desiredState: TenantDesiredStateSchema,
      displayName: NameSchema,
      observedState: ServiceStateSchema,
      schoolId: SchoolIdSchema,
      slug: z.string(),
      updatedAt: z.iso.datetime(),
    })
  ),
})

export type HeartBeatData = z.infer<typeof HeartBeatDataSchema>

export const HeartBeatOutputSchema = z.object({
  data: HeartBeatDataSchema,
  signature: z.object({
    algorithm: z.literal('hmac-sha256'),
    value: z.string(),
  }),
})

export type HeartBeatOutput = z.infer<typeof HeartBeatOutputSchema>
