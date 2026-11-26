import type z from 'zod'

export type AppControlCommand = 'create-backup' | 'restore-backup'

export interface AppContractTenant {
  appVersion: string
  port: number
  schoolId: string
}

/**
 * Everything the helper and a released app version agree on.
 * Published app versions are immutable, so a contract is frozen once an app was released with it.
 * The app imports its contract and validates its inputs with the schemas defined here.
 */
export interface AppContract {
  id: number
  backupFileExtension: string
  backupStagingDir: (appRootDir: string) => string
  browserCacheDir: (appInstallationDir: string) => string
  cliBinPath: (appInstallationDir: string) => string
  controlInput: (command: AppControlCommand) => string
  controlInputSchema: z.ZodType<{ type: AppControlCommand }>
  backupFileName: () => string
  environmentVars: (vars: {
    tenant: AppContractTenant
    appRootDir: string
    appInstallationDir: string
    licenseTokenFile: string
  }) => Record<string, string>
  environmentSchema: z.ZodType<Record<string, string>>
  licenseSchema: z.ZodType<any>
  licensePayload: (vars: {
    expiresAt: string
    gracePeriodEndsAt: string
    grants: {
      features: string[]
    }
  }) => z.infer<z.ZodType<any>>
  maxRequestBodyBytes: number
  proxySecretCredentialName: string
  proxySecretHeader: string
  restartPreventExitStatus: number
}
