import { CalVerSchema, NameSchema, VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import { z } from 'zod'
import { PortSchema } from '#priv-helper/library/entites/tenant/port.js'
import {
  SchoolIdSchema,
  TenantDesiredStateSchema,
  TenantStateSchema,
} from '#priv-helper/library/entites/tenant/tenant.js'
import type { SqliteDB } from '../kysely/db-types.gen.ts'

export const TenantDataSchema = new VersionedSchema(
  'v1',
  z.object({
    appVersion: CalVerSchema,
    desiredState: TenantDesiredStateSchema,
    displayName: NameSchema.min(1),
    port: PortSchema,
    proxyServerSecret: z.string(),
    schoolId: SchoolIdSchema,
    state: TenantStateSchema,
  })
)

export type TenantData = z.infer<typeof TenantDataSchema.currentSchema>

export type SqliteTenant = Selectable<SqliteDB['tenants']>
