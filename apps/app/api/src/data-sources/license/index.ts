import { readFile } from 'node:fs/promises'
import { SimpleCache, tryCatch } from '@repo/utils'
import { APP_CONTRACT } from '#api/constants/app-contract.js'
import type { LicenseContext } from '#api/library/context/license.js'
import type { SystemContext } from '#api/library/context/system/system-ctx.js'
import type { License } from '#api/library/entites/license/license.js'

export const createLicenseContext = (
  systemCtx: SystemContext
): LicenseContext => {
  const licenseCache = new SimpleCache({
    staleTimeMs: 1000 * 60 * 60, // 1 hour
  })

  return {
    license: {
      get: async () => {
        return licenseCache.get('license', async () => {
          const fileContent = await readFile(
            systemCtx.licenseFilePath,
            'utf-8'
          ).catch(() => '')

          if (!fileContent) {
            return null
          }

          const parsed = await tryCatch(() =>
            APP_CONTRACT.licenseSchema.parse(JSON.parse(fileContent))
          )

          if (parsed.error) {
            return null
          }

          return {
            expiresAt: new Date(parsed.value.expiresAt),
            gracePeriodEndsAt: new Date(parsed.value.gracePeriodEndsAt),
            grants: {
              features: parsed.value.grants.features,
            },
          } satisfies License
        })
      },
    },
  }
}
