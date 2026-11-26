import { type Brand, type CalVer, NanoIdSchema } from '@repo/utils'
import z from 'zod'

export type TenantId = Brand<string, 'TenantId'>
export type SchoolId = Brand<string, 'SchoolId'>

export const TenantIdSchema = NanoIdSchema.transform((id) => id as TenantId)
export const SchoolIdSchema = NanoIdSchema.transform((id) => id as SchoolId)

export const TenantDesiredStateSchema = z.enum(['running', 'stopped'])
export type TenantDesiredState = z.infer<typeof TenantDesiredStateSchema>

export const TenantStateSchema = z.enum([
  'provisioning',
  'provisioned',
  'starting',
  'activating',
  'active',
  'cleanup_required',
  'deleting',
  'deleted',
  'failed',
])

export type TenantState = z.infer<typeof TenantStateSchema>

export interface Tenant {
  appVersion: CalVer
  createdAt: Date
  deletedAt: Date | null
  desiredState: TenantDesiredState
  displayName: string
  id: TenantId
  port: number
  schoolId: SchoolId
  proxyServerSecret: string
  slug: string
  state: TenantState
  updatedAt: Date
}
