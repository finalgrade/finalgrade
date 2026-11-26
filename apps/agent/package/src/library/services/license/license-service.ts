import { tryCatch } from '@repo/utils'
import { Service } from '../service.js'
import type { GrantsOutput } from './dto/output.js'

export class LicenseService extends Service {
  public async add(licenseToken: string) {
    await this.ctx.licenseManager.set(licenseToken)
  }

  private async updateTenantLicenses(): Promise<void> {
    await this.ctx.licenseManager.fetch()
    const license = await this.ctx.licenseManager.get()

    const tenants = await this.ctx.store.tenants.getAll()

    for (const tenant of tenants) {
      try {
        await this.ctx.licenseManager.createTenantLicense(tenant, license)
      } catch (error) {
        this.ctx.logger.error(
          `Failed to create license for tenant ${tenant.id}: ${error}`
        )
      }
    }
  }

  public async fetch() {
    const license = await this.ctx.licenseManager.get()

    if (!license) {
      throw new Error('No license found. Please add a license first.')
    }

    await this.ctx.licenseManager.fetch()

    await this.updateTenantLicenses()
  }

  public async getGrants(): Promise<GrantsOutput> {
    const license = await tryCatch(() => this.ctx.licenseManager.get())

    return {
      maxTenants: license?.value?.grants.maxTenants ?? 1,
    }
  }
}
