import { TenantIdSchema } from '@repo/priv-helper/library/entites/tenant/tenant.js'
import { CalVerSchema, NameSchema, SlugSchema } from '@repo/utils'
import z from 'zod'

export const CreateTenantInputSchema = z.object({
  appVersion: CalVerSchema,
  displayName: NameSchema.min(1),
  slug: SlugSchema,
})

export type CreateTenantInput = z.infer<typeof CreateTenantInputSchema>

export const UpdateTenantInputSchema = CreateTenantInputSchema.extend({
  id: TenantIdSchema,
})

export type UpdateTenantInput = z.infer<typeof UpdateTenantInputSchema>
