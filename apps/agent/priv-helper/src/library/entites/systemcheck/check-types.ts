import z from 'zod'
import { TenantIdSchema } from '../tenant/tenant.js'

export const SystemCheckCategoryEnumSchema = z.enum([
  'host',
  'permission',
  'identity',
  'backup',
  'tenant',
  'caddy',
])

export type SystemCheckCategoryEnum = z.infer<
  typeof SystemCheckCategoryEnumSchema
>

const PermissionCheckBaseSchema = z.object({
  category: z.literal(SystemCheckCategoryEnumSchema.enum.permission),
})

const PermissionCheckTypeSchema = z.discriminatedUnion('type', [
  PermissionCheckBaseSchema.extend({
    entryType: z.enum(['file', 'directory']),
    path: z.string().min(1).max(2_048),
    type: z.literal('permission.ownership'),
  }),
  PermissionCheckBaseSchema.extend({
    entryType: z.enum(['file', 'directory']),
    path: z.string().min(1).max(2_048),
    type: z.literal('permission.mode'),
  }),
])

const IdentityCheckBaseSchema = z.object({
  category: z.literal(SystemCheckCategoryEnumSchema.enum.identity),
})

const IdentityCheckTypeSchema = z.discriminatedUnion('type', [
  IdentityCheckBaseSchema.extend({
    type: z.literal('identity.agent-user'),
  }),
  IdentityCheckBaseSchema.extend({
    type: z.literal('identity.agent-group'),
  }),
  IdentityCheckBaseSchema.extend({
    type: z.literal('identity.agent-no-login-shell'),
  }),
  IdentityCheckBaseSchema.extend({
    type: z.literal('identity.agent-no-home-directory'),
  }),
  IdentityCheckBaseSchema.extend({
    type: z.literal('identity.build-user'),
  }),
])

const HostCheckBaseSchema = z.object({
  category: z.literal(SystemCheckCategoryEnumSchema.enum.host),
})

const HostCheckTypeSchema = z.discriminatedUnion('type', [
  HostCheckBaseSchema.extend({
    type: z.literal('host.inode-space'),
  }),
  HostCheckBaseSchema.extend({
    type: z.literal('host.memory-availability'),
  }),
  HostCheckBaseSchema.extend({
    type: z.literal('host.disk-space'),
  }),
  HostCheckBaseSchema.extend({
    type: z.literal('host.node-version'),
  }),
  HostCheckBaseSchema.extend({
    type: z.literal('host.npm-installed'),
  }),
  HostCheckBaseSchema.extend({
    type: z.literal('host.tenant-fs-tools'),
  }),
  HostCheckBaseSchema.extend({
    type: z.literal('host.app-build-tools'),
  }),
])

const BackupCheckBaseSchema = z.object({
  category: z.literal(SystemCheckCategoryEnumSchema.enum.backup),
})

const BackupCheckTypeSchema = z.discriminatedUnion('type', [
  BackupCheckBaseSchema.extend({
    type: z.literal('backup.registry-matches-files'),
  }),
])

const TenantCheckBaseSchema = z.object({
  category: z.literal(SystemCheckCategoryEnumSchema.enum.tenant),
  tenantId: TenantIdSchema,
})

const TenantCheckTypeSchema = z.discriminatedUnion('type', [
  TenantCheckBaseSchema.extend({
    type: z.literal('tenant.user-exists'),
  }),
  TenantCheckBaseSchema.extend({
    type: z.literal('tenant.group-exists'),
  }),
  TenantCheckBaseSchema.extend({
    type: z.literal('tenant.dir-exists'),
  }),
  TenantCheckBaseSchema.extend({
    type: z.literal('tenant.systemd-service-exists'),
  }),
  TenantCheckBaseSchema.extend({
    type: z.literal('tenant.systemd-service-valid'),
  }),
  TenantCheckBaseSchema.extend({
    type: z.literal('tenant.systemd-status-matches-desired-state'),
  }),
  TenantCheckBaseSchema.extend({
    type: z.literal('tenant.disk-space-quota'),
  }),
])

const CaddyCheckBaseSchema = z.object({
  category: z.literal(SystemCheckCategoryEnumSchema.enum.caddy),
})

const CaddyCheckTypeSchema = z.discriminatedUnion('type', [
  CaddyCheckBaseSchema.extend({
    type: z.literal('caddy.installed'),
  }),

  CaddyCheckBaseSchema.extend({
    type: z.literal('caddy.service-enabled'),
  }),

  CaddyCheckBaseSchema.extend({
    type: z.literal('caddy.service-active'),
  }),

  CaddyCheckBaseSchema.extend({
    type: z.literal('caddy.config-valid'),
  }),

  CaddyCheckBaseSchema.extend({
    type: z.literal('caddy.http-api-not-accessible'),
  }),
])

export const SystemCheckTypeSchema = z.discriminatedUnion('type', [
  PermissionCheckTypeSchema,
  HostCheckTypeSchema,
  IdentityCheckTypeSchema,
  BackupCheckTypeSchema,
  TenantCheckTypeSchema,
  CaddyCheckTypeSchema,
])
