import { PortSchema } from '@repo/priv-helper/library/entites/tenant/port.js'
import {
  TenantDesiredStateSchema,
  TenantIdSchema,
  TenantStateSchema,
} from '@repo/priv-helper/library/entites/tenant/tenant.js'
import { CalVerSchema, NameSchema, SlugSchema } from '@repo/utils'
import z from 'zod'

export const TenantOutputSchema = z.object({
  appVersion: CalVerSchema,
  createdAt: z.iso.datetime(),
  deletedAt: z.iso.datetime().nullable(),
  desiredState: TenantDesiredStateSchema,
  displayName: NameSchema.min(1),
  id: TenantIdSchema,
  port: PortSchema,
  slug: SlugSchema,
  state: TenantStateSchema,
  updatedAt: z.iso.datetime(),
})

export type TenantOutput = z.infer<typeof TenantOutputSchema>
