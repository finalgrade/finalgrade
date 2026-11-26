import { findNextAvailablePort } from '@repo/priv-helper/library/entites/tenant/port.js'
import type { Tenant } from '@repo/priv-helper/library/entites/tenant/tenant.js'
import { createNanoId, isNewerCalVer, tryCatch } from '@repo/utils'
import { generateSecureRandomString } from '@repo/utils/node'
import { Service } from '../service.js'
import type { CreateTenantInput, UpdateTenantInput } from './dto/input.js'
import { type TenantOutput, TenantOutputSchema } from './dto/output.js'

export class TenantService extends Service {
  public async list(opts?: {
    includeDeleted?: boolean
  }): Promise<TenantOutput[]> {
    const tenants = await this.ctx.store.tenants.getAll({
      includeDeleted: opts?.includeDeleted ?? false,
    })

    return TenantOutputSchema.array().decode(
      tenants.map((tenant) => ({
        appVersion: tenant.appVersion,
        createdAt: tenant.createdAt.toISOString(),
        deletedAt: tenant.deletedAt?.toISOString() ?? null,
        desiredState: tenant.desiredState,
        displayName: tenant.displayName,
        id: tenant.id,
        port: tenant.port,
        slug: tenant.slug,
        state: tenant.state,
        updatedAt: tenant.updatedAt.toISOString(),
      }))
    )
  }

  public async create(inputs: CreateTenantInput[]) {
    const tenants = await this.ctx.store.tenants.getAll()

    const usedPorts = tenants.map((tenant) => tenant.port)

    const displayNames = tenants.map((tenant) =>
      tenant.displayName.toLowerCase()
    )

    const slugs = tenants.map((tenant) => tenant.slug.toLowerCase())

    if (
      inputs.some((input) =>
        displayNames.includes(input.displayName.toLowerCase())
      )
    ) {
      throw new Error('Duplicate display name found')
    }

    if (inputs.some((input) => slugs.includes(input.slug.toLowerCase()))) {
      throw new Error('Duplicate slug found')
    }

    const now = new Date()

    const insertedTenants = await this.ctx.store.tenants.upsert(
      inputs.map((input) => {
        const port = findNextAvailablePort(usedPorts)
        usedPorts.push(port)

        return {
          appVersion: input.appVersion,
          createdAt: now,
          deletedAt: null,
          desiredState: 'stopped',
          displayName: input.displayName,
          id: createNanoId<Tenant['id']>(),
          port,
          proxyServerSecret: generateSecureRandomString(),
          schoolId: createNanoId<Tenant['schoolId']>(),
          slug: input.slug,
          state: 'provisioning',
          updatedAt: now,
        }
      })
    )

    for (const tenant of insertedTenants) {
      const result = await tryCatch(async () => {
        await this.ctx.privilegedHelper.provideTenant(tenant.id)
      })

      if (result.error) {
        this.ctx.logger.error(
          `Failed to upsert tenant ${tenant.id} in privileged helper: ${result.error.message}`
        )

        await this.audit(`Failed to create tenant ${tenant.id}`, {
          action: {
            result: {
              reason: {
                type: 'tenant-provision-failed',
              },
              type: 'failure',
            },
            tenantId: tenant.id,
            type: 'tenant.create',
          },
          entityId: tenant.id,
          entityType: 'tenant',
        })

        continue
      }

      await this.audit(`Created tenant ${tenant.id}`, {
        action: {
          result: {
            type: 'success',
          },
          tenantId: tenant.id,
          type: 'tenant.create',
        },
        entityId: tenant.id,
        entityType: 'tenant',
      })
    }

    await this.ctx.privilegedHelper.sendHeartbeat()

    return TenantOutputSchema.array().decode(
      insertedTenants.map((tenant) => ({
        appVersion: tenant.appVersion,
        createdAt: tenant.createdAt.toISOString(),
        deletedAt: tenant.deletedAt?.toISOString() ?? null,
        desiredState: tenant.desiredState,
        displayName: tenant.displayName,
        id: tenant.id,
        port: tenant.port,
        slug: tenant.slug,
        state: tenant.state,
        updatedAt: tenant.updatedAt.toISOString(),
      }))
    )
  }

  public async update(inputs: UpdateTenantInput[]) {
    const tenants = await this.ctx.store.tenants.getAll()

    const nextTenants = inputs.flatMap((input) => {
      const existingTenant = tenants.find((t) => t.id === input.id)
      if (!existingTenant) {
        throw new Error(`Tenant with id ${input.id} not found`)
      }

      if (!isNewerCalVer(input.appVersion, existingTenant.appVersion)) {
        return []
      }

      return {
        appVersion: input.appVersion || existingTenant.appVersion,
        createdAt: existingTenant.createdAt,
        deletedAt: existingTenant.deletedAt,
        desiredState: existingTenant.desiredState,
        displayName: input.displayName || existingTenant.displayName,
        id: input.id,
        port: existingTenant.port,
        proxyServerSecret: existingTenant.proxyServerSecret,
        schoolId: existingTenant.schoolId,
        slug: input.slug || existingTenant.slug,
        state: 'provisioning',
        updatedAt: new Date(),
      } satisfies Tenant
    })

    const updatedTenants = this.ctx.store.tenants.upsert(nextTenants)

    for (const tenant of await updatedTenants) {
      await this.ctx.privilegedHelper.provideTenant(tenant.id)
    }

    await this.ctx.privilegedHelper.sendHeartbeat()
  }

  public async delete(ids: Tenant['id'][]) {
    const tenants = await this.ctx.store.tenants.getAll()

    const updatedTenants = await this.ctx.store.tenants.upsert(
      await Promise.all(
        ids.map(async (id) => {
          const existingTenant = tenants.find((t) => t.id === id)
          if (!existingTenant) {
            await this.audit(`Failed to delete tenant ${id}`, {
              action: {
                result: {
                  reason: {
                    type: 'tenant-not-found',
                  },
                  type: 'failure',
                },
                tenantId: id,
                type: 'tenant.delete',
              },
              entityId: id,
              entityType: 'tenant',
            })

            throw new Error(`Tenant with id ${id} not found`)
          }

          const now = new Date()

          return {
            ...existingTenant,
            deletedAt: now,
            state: 'deleting',
            updatedAt: now,
          } satisfies Tenant
        })
      )
    )

    for (const tenant of updatedTenants) {
      const result = await tryCatch(async () => {
        await this.ctx.privilegedHelper.provideTenant(tenant.id)

        await this.audit(`Deleted tenant ${tenant.id}`, {
          action: {
            result: {
              type: 'success',
            },
            tenantId: tenant.id,
            type: 'tenant.delete',
          },
          entityId: tenant.id,
          entityType: 'tenant',
        })
      })

      if (result.error) {
        await this.audit(`Failed to delete tenant ${tenant.id}`, {
          action: {
            result: {
              reason: {
                type: 'tenant-provision-failed',
              },
              type: 'failure',
            },
            tenantId: tenant.id,
            type: 'tenant.delete',
          },
          entityId: tenant.id,
          entityType: 'tenant',
        })

        throw result.error
      }
    }

    await this.ctx.privilegedHelper.sendHeartbeat()
  }

  public async undelete(ids: Tenant['id'][]) {
    const tenants = await this.ctx.store.tenants.getAll({
      includeDeleted: true,
    })

    const updatedTenants = this.ctx.store.tenants.upsert(
      ids.map((id) => {
        const existingTenant = tenants.find((t) => t.id === id)
        if (!existingTenant) {
          throw new Error(`Tenant with id ${id} not found`)
        }
        return {
          ...existingTenant,
          deletedAt: null,
          state: 'provisioning',
          updatedAt: new Date(),
        }
      })
    )

    for (const tenant of await updatedTenants) {
      const result = await tryCatch(async () => {
        await this.ctx.privilegedHelper.provideTenant(tenant.id)
      })

      if (result.error) {
        await this.audit(`Failed to recover tenant ${tenant.id}`, {
          action: {
            result: {
              reason: {
                type: 'tenant-provision-failed',
              },
              type: 'failure',
            },
            tenantId: tenant.id,
            type: 'tenant.undelete',
          },
          entityId: tenant.id,
          entityType: 'tenant',
        })
      }

      await this.audit(`Recovered tenant ${tenant.id}`, {
        action: {
          result: {
            type: 'success',
          },
          tenantId: tenant.id,
          type: 'tenant.undelete',
        },
        entityId: tenant.id,
        entityType: 'tenant',
      })
    }

    await this.ctx.privilegedHelper.sendHeartbeat()
  }

  public async start(ids: Tenant['id'][]) {
    const releaseManifest = await this.ctx.store.trustedReleaseManifest.get()
    const trustedReleases =
      releaseManifest?.manifest.releases.map((r) => r.version) ?? []
    const tenants = await this.ctx.store.tenants.getAll()

    const tenantMap = new Map(tenants.map((tenant) => [tenant.id, tenant]))

    for (const id of ids) {
      const tenant = tenantMap.get(id)

      if (!tenant) {
        throw new Error(`Tenant with id ${id} not found`)
      }

      if (!trustedReleases.includes(tenant.appVersion)) {
        throw new Error(
          `Tenant ${id} has untrusted app version ${tenant.appVersion}`
        )
      }

      const result = await tryCatch(async () => {
        await this.ctx.privilegedHelper.startTenantService(id)
      })

      if (result.error) {
        this.ctx.logger.error(
          `Failed to start tenant service ${id} in privileged helper.`,
          result.error
        )
        throw result.error
      }

      this.ctx.logger.info(`Started tenant service ${id}`)
    }

    await this.ctx.privilegedHelper.sendHeartbeat()
  }

  public async stop(ids: Tenant['id'][]) {
    for (const id of ids) {
      const result = await tryCatch(async () => {
        await this.ctx.privilegedHelper.stopTenantService(id)
      })

      if (result.error) {
        this.ctx.logger.error(
          `Failed to stop tenant service ${id} in privileged helper.`,
          result.error
        )
        throw result.error
      }

      this.ctx.logger.info(`Stopped tenant service ${id}`)
    }

    await this.ctx.privilegedHelper.sendHeartbeat()
  }

  public async updateAppsToLatestVersion() {
    const manifest = await this.ctx.store.trustedReleaseManifest.get()

    const latestVersion = manifest?.manifest.releases
      .map((r) => r.version)
      .sort()
      .pop()

    if (!latestVersion) {
      throw new Error('No app versions found in the release manifest')
    }

    const tenants = await this.ctx.store.tenants.getAll()

    const tenantsToUpdate = tenants.filter((tenant) => {
      if (isNewerCalVer(latestVersion, tenant.appVersion)) {
        return true
      }

      return false
    })

    await this.update(
      tenantsToUpdate.map((tenant) => ({
        ...tenant,
        appVersion: latestVersion,
      }))
    )

    for (const tenant of tenantsToUpdate) {
      await this.ctx.privilegedHelper.provideTenant(tenant.id)
    }

    await this.ctx.privilegedHelper.sendHeartbeat()
  }

  public async cleanUp(): Promise<void> {
    await this.ctx.privilegedHelper.deleteUnusedAppVersions()
  }
}
