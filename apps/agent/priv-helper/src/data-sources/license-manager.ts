import { readFile, rename, writeFile } from 'node:fs/promises'
import { LicenseVerifier } from '@repo/license-token/helper/license/license-verifier.js'
import { getLicenseUrl } from '@repo/license-token/helper/url.js'
import { SignedLicenseTokenSchema } from '@repo/license-token/types/license-token.js'
import { createNanoId, tryCatch } from '@repo/utils'
import { httpGet } from '@repo/utils/node'
import { remove } from 'fs-extra/esm'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import type { AppContracts } from '#priv-helper/library/context/app-contracts.js'
import type { LicenseManager } from '#priv-helper/library/context/license-manager.js'
import type { LicenseToken } from '#priv-helper/library/entites/license-token/license-token.js'
import { ensureFileSystemEntry } from '#priv-helper/library/helper/create-filesystem-entry.js'

export const createLicenseManager = (
  appContracts: AppContracts
): LicenseManager => {
  const licenseVerifier = new LicenseVerifier({
    gracePeriod: 30 * 24 * 60 * 60 * 1000, // 30 days
  })

  return {
    createTenantLicense: async (tenant, license) => {
      const licenseFileEntry = FILE_SYSTEM_ENTRIES.tenants.tenantLicenseFile(
        tenant.id
      )

      if (!license) {
        await remove(licenseFileEntry.path).catch(() => null)
        return
      }

      const appContract = await appContracts.get(tenant.appVersion)

      if (!appContract) {
        throw new Error(
          `No app contract found for app version ${tenant.appVersion}. Skipping license update for tenant ${tenant.id}.`
        )
      }

      const licensePayload = appContract.licensePayload({
        expiresAt: license.expiresAt.toISOString(),
        gracePeriodEndsAt: license.gracePeriodEndsAt.toISOString(),
        grants: {
          features: [],
        },
      })

      await writeFile(licenseFileEntry.path, JSON.stringify(licensePayload), {
        encoding: 'utf-8',
      })

      await ensureFileSystemEntry(licenseFileEntry)
    },
    fetch: async () => {
      const fileContent = await readFile(
        FILE_SYSTEM_ENTRIES.agent.licenseFile.path,
        {
          encoding: 'utf-8',
        }
      ).catch(() => null)

      if (!fileContent) {
        return
      }

      const license = await tryCatch(() =>
        SignedLicenseTokenSchema.fromStore(fileContent)
      )

      if (license.error) {
        return
      }

      const licenseId = license.value.id

      if (!licenseId) {
        return
      }

      const licenseUrl = getLicenseUrl(licenseId)

      const fetchedToken = await httpGet(licenseUrl)

      const licenseVerificationResult = await tryCatch(() =>
        licenseVerifier.verify(fetchedToken)
      )

      if (licenseVerificationResult.error) {
        return
      }

      if (licenseVerificationResult.value.licenseId !== licenseId) {
        return
      }

      const tempLicenseFilePath = `${FILE_SYSTEM_ENTRIES.agent.licenseFile.path}.tmp-${createNanoId()}`

      await writeFile(tempLicenseFilePath, fetchedToken, {
        encoding: 'utf-8',
        flag: 'wx',
      })

      await rename(
        tempLicenseFilePath,
        FILE_SYSTEM_ENTRIES.agent.licenseFile.path
      )
      await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agent.licenseFile)
    },
    get: async () => {
      const fileContent = await readFile(
        FILE_SYSTEM_ENTRIES.agent.licenseFile.path,
        {
          encoding: 'utf-8',
        }
      ).catch(() => null)

      if (!fileContent) {
        return null
      }

      const verifiedResult = await tryCatch(() =>
        licenseVerifier.verify(fileContent)
      )

      if (verifiedResult.error) {
        return null
      }

      const license = verifiedResult.value

      return {
        createdAt: new Date(license.token.createdAt),
        expiresAt: new Date(license.token.expiresAt),
        gracePeriodEndsAt: license.gracePeriodEndsAt,
        grants: {
          maxTenants: license.token.grants.maxTenants || 1,
        },
        id: license.licenseId,
        inGracePeriod: license.inGracePeriod,
        isExpired: license.isExpired,
      } satisfies LicenseToken
    },
    set: async (tokenBase64: string) => {
      const tokenBuffer = Buffer.from(tokenBase64, 'base64')

      await writeFile(FILE_SYSTEM_ENTRIES.agent.licenseFile.path, tokenBuffer, {
        encoding: 'utf-8',
      })
      await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agent.licenseFile)
    },
  }
}
