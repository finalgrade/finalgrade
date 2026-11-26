import type { Context } from '../../library/context/index.js'
import type { Library } from '../../library/services/index.js'
import { commands } from './commands.js'

export const createCliBinding = (lib: Library, ctx: Context) => {
  return commands.run({
    checkSystem: () => lib.systemCheckService.run(),
    createAgentBackup: (args) => lib.agentBackupService.create(args),
    createTenantBackup: (args) => lib.tenantBackupService.create(args),
    createTrustedReleaseManifest: () =>
      lib.systemService.createTrustedReleaseManifest(),
    deleteExpiredTenantBackups: () =>
      lib.tenantBackupService.deleteExpiredBackups(),
    deleteTenantBackup: (args) => lib.tenantBackupService.delete(args),
    deleteUnusedAppVersions: () => lib.tenantService.deleteUnusedAppVersions(),
    generateTenantBackupAgeKeys: (args) =>
      lib.tenantBackupService.generateAgeKeys(args?.masterPublicRecipient),
    hasMasterPublicRecipient: () =>
      lib.tenantBackupService.hasMasterPublicRecipient(),
    provideTenant: (args) => lib.tenantService.provideTenant(args),
    purgeTenant: (args) => lib.tenantService.purge(args),
    reconcileAgentDaemonService: () =>
      lib.systemService.reconcileAgentDaemonService(),
    restoreAgentBackup: (args) => lib.agentBackupService.restore(args),
    restoreTenantBackup: (args) => lib.tenantBackupService.restore(args),
    sendHeartbeat: () => lib.systemService.sendHeartbeat(),
    setup: () => lib.systemService.setup(),
    startTenantService: (args) => lib.tenantService.startService(args),
    stopTenantService: (args) => lib.tenantService.stopService(args),
  })
}
