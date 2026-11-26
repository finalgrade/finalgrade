import { Command } from 'commander'
import pckJson from './../../../package.json' with { type: 'json' }
import type { Context } from '../../library/context/index.js'
import type { Library } from '../../library/services/index.js'
import { createAgentBackupCreateCommand } from './commands/agent-backup/create.js'
import { createAgentBackupListCommand } from './commands/agent-backup/list.js'
import { createAgentBackupRestoreCommand } from './commands/agent-backup/restore.js'
import { createUpdateAgentBackupS3ConfigCommand } from './commands/agent-backup/s3-config.js'
import { createAuditsCommand } from './commands/audit.js'
import { createBackupCreateCommand } from './commands/backup/create.js'
import { createBackupDownloadCommand } from './commands/backup/download.js'
import { createGenerateTenantBackupAgeKeysCommand } from './commands/backup/gen-age-keys.js'
import { createBackupListCommand } from './commands/backup/list.js'
import { createBackupRestoreCommand } from './commands/backup/restore.js'
import { createUpdateTenantBackupS3ConfigCommand } from './commands/backup/s3-config.js'
import { createCheckCommand } from './commands/check.js'
import { createConfigCommand } from './commands/config.js'
import { createDisableCommand } from './commands/disable.js'
import { createEnableCommand } from './commands/enable.js'
import { addLicenseCreateCommand } from './commands/license/add.js'
import { fetchLicenseCreateCommand } from './commands/license/fetch.js'
import { createSetMasterKeyCommand } from './commands/set-masterkey.js'
import { createSetupCommand } from './commands/setup.js'
import { createTenantCreateCommand } from './commands/tenant/create.js'
import { createTenantDeleteCommand } from './commands/tenant/delete.js'
import { createTenantStartCommand } from './commands/tenant/start.js'
import { createTenantStopCommand } from './commands/tenant/stop.js'
import { createTenantRecoverCommand } from './commands/tenant/undelete.js'
import { createTenantUpdateCommand } from './commands/tenant/update.js'
import { createUpdateTenantAppsToLatestVersionCommand } from './commands/update-apps.js'
import { createUpdateReleasesCommand } from './commands/update-releases.js'

const APP_VERSION = pckJson.version

const nodeVersion = process.versions.node.split('.')

const MIN_NODE_MAJOR_VERSION = 26

if (Number.parseInt(nodeVersion[0], 10) < MIN_NODE_MAJOR_VERSION) {
  console.log(
    `\nYour Node.js version (${process.versions.node}) is too old to. \nPlease update to version ${MIN_NODE_MAJOR_VERSION} or later!\n`
  )
  process.exit(0)
}

export const createCliBinding = (lib: Library, ctx: Context): Command => {
  process.on('SIGINT', () => process.exit(0))
  process.on('SIGTERM', () => process.exit(0))

  const program = new Command()
    .name('finalgrade-agent')
    .description('Server Agent CLI for FinalGrade on linux')
    .version(APP_VERSION, '-v, --version', 'display the version number')

  const configCommand = createConfigCommand(lib, ctx)

  const updateAppsToLatestVersionCommand =
    createUpdateTenantAppsToLatestVersionCommand(lib, ctx)
  const setupCommand = createSetupCommand(lib, ctx)
  const enableCommand = createEnableCommand(lib, ctx)
  const disableCommand = createDisableCommand(lib, ctx)
  const auditsCommand = createAuditsCommand(lib, ctx)
  const updateReleasesCommand = createUpdateReleasesCommand(lib, ctx)
  const checkCommand = createCheckCommand(lib, ctx)
  const setMasterKeyCommand = createSetMasterKeyCommand(lib, ctx)

  program.addCommand(setupCommand)
  program.addCommand(checkCommand)
  program.addCommand(configCommand)
  program.addCommand(updateAppsToLatestVersionCommand)
  program.addCommand(enableCommand)
  program.addCommand(disableCommand)
  program.addCommand(auditsCommand)
  program.addCommand(updateReleasesCommand)
  program.addCommand(setMasterKeyCommand)

  const agentBackupCommand = new Command('agent-backup').description(
    'Manage agent backups'
  )
  const updateAgentBackupS3Command = createUpdateAgentBackupS3ConfigCommand(
    lib,
    ctx
  )

  agentBackupCommand.addCommand(updateAgentBackupS3Command)
  agentBackupCommand.addCommand(createAgentBackupCreateCommand(lib, ctx))
  agentBackupCommand.addCommand(createAgentBackupListCommand(lib, ctx))
  agentBackupCommand.addCommand(createAgentBackupRestoreCommand(lib, ctx))

  program.addCommand(agentBackupCommand)

  const tenantCommand = new Command('tenant').description('Manage tenants')
  const createTenantCommand = createTenantCreateCommand(lib, ctx)
  const updateTenantCommand = createTenantUpdateCommand(lib, ctx)
  const deleteTenantCommand = createTenantDeleteCommand(lib, ctx)
  const recoverTenantCommand = createTenantRecoverCommand(lib, ctx)
  const startTenantCommand = createTenantStartCommand(lib, ctx)
  const stopTenantCommand = createTenantStopCommand(lib, ctx)

  tenantCommand.addCommand(createTenantCommand)
  tenantCommand.addCommand(updateTenantCommand)
  tenantCommand.addCommand(deleteTenantCommand)
  tenantCommand.addCommand(recoverTenantCommand)
  tenantCommand.addCommand(startTenantCommand)
  tenantCommand.addCommand(stopTenantCommand)

  const backupCommand = new Command('backup').description(
    'Manage tenant backups'
  )
  const listBackupsCommand = createBackupListCommand(lib, ctx)
  const createBackupCommand = createBackupCreateCommand(lib, ctx)
  const downloadBackupCommand = createBackupDownloadCommand(lib, ctx)
  const restoreBackupCommand = createBackupRestoreCommand(lib, ctx)
  const generateAgeKeysCommand = createGenerateTenantBackupAgeKeysCommand(
    lib,
    ctx
  )
  const updateTenantBackupS3Command = createUpdateTenantBackupS3ConfigCommand(
    lib,
    ctx
  )

  backupCommand.addCommand(createBackupCommand)
  backupCommand.addCommand(listBackupsCommand)
  backupCommand.addCommand(downloadBackupCommand)
  backupCommand.addCommand(restoreBackupCommand)
  backupCommand.addCommand(generateAgeKeysCommand)
  backupCommand.addCommand(updateTenantBackupS3Command)

  const licenseCommand = new Command('license').description('Manage licenses')
  const addLicenseCommand = addLicenseCreateCommand(lib, ctx)
  const fetchLicenseCommand = fetchLicenseCreateCommand(lib, ctx)

  licenseCommand.addCommand(addLicenseCommand)
  licenseCommand.addCommand(fetchLicenseCommand)

  program.addCommand(tenantCommand)
  program.addCommand(backupCommand)
  program.addCommand(licenseCommand)

  return program
}
