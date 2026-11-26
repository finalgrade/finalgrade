import { select } from '@inquirer/prompts'
import { chalk } from '#agent/helper/chalk.js'
import type { Library } from '#agent/library/services/index.js'
import type { TenantOutput } from '#agent/library/services/tenant/dto/output.js'

export const selectTenant = async (
  lib: Library,
  opts?: {
    deleted?: boolean
  }
): Promise<TenantOutput> => {
  const tenants = await lib.tenantService.list({
    includeDeleted: opts?.deleted,
  })

  const notDeletedTenants = tenants.filter((tenant) =>
    opts?.deleted ? tenant.deletedAt !== null : tenant.deletedAt === null
  )

  if (notDeletedTenants.length === 0) {
    console.log('No tenants found. Please create a tenant first.')
    process.exit(0)
  }

  const selectedTenantId = await select({
    choices: notDeletedTenants.map((tenant) => ({
      name: `${tenant.displayName} (${tenant.slug}) ${chalk.yellow(`[${tenant.state}]`)}`,
      value: tenant.id,
    })),
    message: 'Select a tenant:',
  })

  const selectedTenant = notDeletedTenants.find(
    (tenant) => tenant.id === selectedTenantId
  )

  if (!selectedTenant) {
    throw new Error('Selected tenant not found.')
  }

  return selectedTenant
}
