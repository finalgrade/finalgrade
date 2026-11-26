import { join } from 'node:path'
import { LogLevelNameSchema } from '@repo/logger/types/level.js'
import { CalVerSchema, createNanoId } from '@repo/utils'
import z from 'zod'
import type { AppContract } from '../app-contract.js'

const BACKUP_FILE_EXTENSION = '.tar.gz'

// tenants have no home directory, so Chrome lives in the read-only install dir
const browserCacheDir = (appInstallationDir: string) =>
  join(appInstallationDir, 'browser-cache')

const ControlInputSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('create-backup') }),
  z.object({ type: z.literal('restore-backup') }),
])

const EnvironmentSchema = z.object({
  APP_ROOT_DIR: z.string().min(1),
  APP_VERSION: CalVerSchema,
  CREDENTIALS_DIRECTORY: z.string().min(1),
  LICENSE_TOKEN_FILE_PATH: z.string(),
  LOG_LEVEL: LogLevelNameSchema,
  PORT: z.string().regex(/^\d+$/),
  PUPPETEER_CACHE_DIR: z.string().min(1),
  SCHOOL_ID: z.string().min(1),
})

const LicenseSchema = z.object({
  expiresAt: z.iso.datetime(),
  gracePeriodEndsAt: z.iso.datetime(),
  grants: z.object({
    features: z.array(z.string()),
  }),
})

// systemd provides CREDENTIALS_DIRECTORY itself, the helper must not set it
const UnitEnvironmentSchema = EnvironmentSchema.omit({
  CREDENTIALS_DIRECTORY: true,
})

// FROZEN: never edit once an app version using it was released. Add a new contract instead.
export const appContractV1 = {
  backupFileExtension: BACKUP_FILE_EXTENSION,
  backupFileName: () => `${createNanoId()}${BACKUP_FILE_EXTENSION}`,
  backupStagingDir: (appRootDir) => join(appRootDir, 'backups', 'staging'),
  browserCacheDir,
  cliBinPath: (appInstallationDir) =>
    join(
      appInstallationDir,
      'node_modules',
      '@finalgrade/app',
      'dist',
      'cli.cjs'
    ),
  controlInput: (type) => JSON.stringify(ControlInputSchema.decode({ type })),
  controlInputSchema: ControlInputSchema,
  environmentSchema: EnvironmentSchema,
  environmentVars: ({
    tenant,
    appRootDir,
    appInstallationDir,
    licenseTokenFile,
  }) =>
    UnitEnvironmentSchema.decode({
      APP_ROOT_DIR: appRootDir,
      APP_VERSION: tenant.appVersion,
      LICENSE_TOKEN_FILE_PATH: licenseTokenFile,
      LOG_LEVEL: 'info',
      PORT: tenant.port.toString(),
      PUPPETEER_CACHE_DIR: browserCacheDir(appInstallationDir),
      SCHOOL_ID: tenant.schoolId,
    }),
  id: 1,
  licensePayload: (vars) =>
    LicenseSchema.decode({
      expiresAt: vars.expiresAt,
      gracePeriodEndsAt: vars.gracePeriodEndsAt,
      grants: {
        features: vars.grants.features,
      },
    }),
  licenseSchema: LicenseSchema,
  maxRequestBodyBytes: 10 * 1024 * 1024,
  proxySecretCredentialName: 'proxy-server-secret',
  proxySecretHeader: 'x-finalgrade-proxy-secret',
  restartPreventExitStatus: 78,
} satisfies AppContract
