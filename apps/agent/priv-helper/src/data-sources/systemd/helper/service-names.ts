import { glob } from '@repo/utils/node'
import type { Tenant } from '#priv-helper/library/entites/tenant/tenant.js'
import { TENANT_SERVICE_NAME_PREFIX } from '../const.js'

export const createSystemdUnitNames = (id: Tenant['id']) => ({
  createBackup: `${TENANT_SERVICE_NAME_PREFIX}-${id}-create-backup`,
  restoreBackup: `${TENANT_SERVICE_NAME_PREFIX}-${id}-restore-backup`,
  start: `${TENANT_SERVICE_NAME_PREFIX}-${id}`,
})

export const getTenantSystemUnitNames = async (): Promise<string[]> => {
  const files = await glob(`${TENANT_SERVICE_NAME_PREFIX}-*.service`, {
    cwd: '/etc/systemd/system',
  })

  return files.map((file) => file.substring(0, file.length - '.service'.length))
}
