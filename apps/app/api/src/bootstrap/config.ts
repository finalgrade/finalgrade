import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createCalVer } from '@repo/utils'
import { APP_CONTRACT } from '#api/constants/app-contract.js'
import type { SystemConfig } from '#api/library/context/system/system-ctx.js'

// all variables are optional so the app can also run outside of a tenant unit, e.g. in dev
const EnvironmentVariablesSchema = APP_CONTRACT.environmentSchema.partial()

export const createConfig = async (): Promise<SystemConfig> => {
  const env = EnvironmentVariablesSchema.parse(process.env)

  const port = env.PORT ? Number(env.PORT) : 3000
  const logLevel = env.LOG_LEVEL || 'info'
  const proxyServerSecret = env.CREDENTIALS_DIRECTORY
    ? (
        await readFile(
          join(
            env.CREDENTIALS_DIRECTORY,
            APP_CONTRACT.proxySecretCredentialName
          ),
          'utf-8'
        )
      ).trim()
    : ''

  return {
    appRootDir: env.APP_ROOT_DIR || null,
    appVersion: env.APP_VERSION || createCalVer(new Date(), 0),
    licenseTokenFilePath: env.LICENSE_TOKEN_FILE_PATH || '',
    logLevel,
    port,
    proxyServerSecret,
    schoolId: env.SCHOOL_ID || 'default-school',
  }
}
