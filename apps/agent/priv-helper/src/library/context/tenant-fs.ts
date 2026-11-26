import type { Readable } from 'node:stream'
import type { Tenant } from '../entites/tenant/tenant.js'

/**
 * File access inside tenant-controlled directories.
 * Every operation runs with the uid/gid of the tenant, never as root,
 * so symlinks or races planted by the tenant cannot reach anything the tenant
 * could not already access.
 */
export interface TenantFs {
  clearDir: (input: {
    tenantId: Tenant['id']
    dirPath: string
  }) => Promise<void>
  listFiles: (input: {
    tenantId: Tenant['id']
    dirPath: string
  }) => Promise<string[]>
  readFile: (input: {
    tenantId: Tenant['id']
    filePath: string
  }) => Promise<Readable>
  writeFile: (input: {
    tenantId: Tenant['id']
    filePath: string
    source: Readable
  }) => Promise<void>
  remove: (input: { tenantId: Tenant['id']; path: string }) => Promise<void>
}
