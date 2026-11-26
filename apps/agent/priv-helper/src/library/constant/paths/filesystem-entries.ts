import { join } from 'node:path'
import type { AgentBackupId } from '../../entites/agent-backup/agent-backup-id.js'
import type { Backup } from '../../entites/backup/backup.js'
import type { Tenant } from '../../entites/tenant/tenant.js'
import {
  AGENT_GROUP_NAME,
  AGENT_USER_NAME,
  createTenantUserName,
} from '../user.js'
import {
  AGENT_BACKUP_STAGING_DIR,
  AGENT_STATE_DIR,
  AGENT_TEMP_DIR,
  APP_BUILD_ROOT_DIR,
  APP_INSTALLATION_ROOT_DIR,
  FG_CONFIG_DIR,
  FG_INSTALLATION_DIR,
  FG_ROOT_DIR,
  TENANTS_DIR,
} from './base.js'
import { type FileSystemPathsRecord, Permission } from './types.js'

const BASE_PATHS = {
  appBuildRootDir: {
    owner: {
      groupName: 'root',
      userName: 'root',
    },
    path: APP_BUILD_ROOT_DIR,
    permissions: {
      group: Permission.None,
      others: Permission.Execute, // the build user only has to reach its own build directory
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },

  rootDir: {
    owner: {
      groupName: 'root',
      userName: 'root',
    },

    path: join(FG_ROOT_DIR),
    permissions: {
      group: Permission.None,
      others: Permission.Execute, // allow others to reach their own directories, but not list them
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },
} satisfies FileSystemPathsRecord

const CADDY_PATHS = {
  caddyFile: {
    owner: {
      groupName: 'caddy',
      userName: 'root',
    },
    path: '/etc/caddy/Caddyfile',
    permissions: {
      group: Permission.Read,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  },
} satisfies FileSystemPathsRecord

const AGENT_STATE_PATHS = {
  databaseFile: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(AGENT_STATE_DIR, 'agent.db'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  },
  licenseFile: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(AGENT_STATE_DIR, 'license.json'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  },
  rootDir: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(AGENT_STATE_DIR),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },
  tempDir: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(AGENT_STATE_DIR, 'temp'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },
  trustedReleaseManifestFile: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(AGENT_STATE_DIR, 'trusted-release-manifest.json'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  },
  untrustedReleaseManifestFile: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(AGENT_TEMP_DIR, 'release-manifest.untrusted.json'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  },
} satisfies FileSystemPathsRecord

const AGENT_INSTALLATION_PATHS = {
  agentInstallationDir: {
    owner: {
      groupName: 'root',
      userName: 'root',
    },
    path: FG_INSTALLATION_DIR,
    permissions: {
      group: Permission.ReadExecute,
      others: Permission.ReadExecute,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },

  appInstallationDir: (version: string) => ({
    owner: {
      groupName: 'root',
      userName: 'root',
    },

    path: join(APP_INSTALLATION_ROOT_DIR, version),
    permissions: {
      group: Permission.ReadExecute,
      others: Permission.ReadExecute,
      owner: Permission.ReadExecute,
    },
    type: 'directory',
  }),

  appInstallationRootDir: {
    owner: {
      groupName: 'root',
      userName: 'root',
    },

    path: APP_INSTALLATION_ROOT_DIR,
    permissions: {
      group: Permission.ReadExecute,
      others: Permission.ReadExecute,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },
  binAgent: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: 'root',
    },
    path: join(FG_INSTALLATION_DIR, 'bin', 'agent'),
    permissions: {
      group: Permission.ReadExecute,
      others: Permission.None,
      owner: Permission.ReadExecute,
    },
    type: 'file',
  },

  binPrivHelper: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: 'root',
    },
    path: join(FG_INSTALLATION_DIR, 'bin', 'priv-helper'),
    permissions: {
      group: Permission.ReadExecute,
      others: Permission.None,
      owner: Permission.ReadExecute,
    },
    type: 'file',
  },
} satisfies FileSystemPathsRecord

const AGENT_CONFIG_PATHS = {
  agentConfigDir: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: 'root',
    },
    path: FG_CONFIG_DIR,
    permissions: {
      group: Permission.ReadExecute,
      others: Permission.None,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },
  agentSettingsFile: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: 'root',
    },
    path: join(FG_CONFIG_DIR, 'settings.json'),
    permissions: {
      group: Permission.Read,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  },

  secretsAgentFile: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: 'root',
    },
    path: join(FG_CONFIG_DIR, 'agent-secrets.json'),
    permissions: {
      group: Permission.Read,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  },

  secretsRootFile: {
    owner: {
      groupName: 'root',
      userName: 'root',
    },
    path: join(FG_CONFIG_DIR, 'root-secrets.json'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  },
} satisfies FileSystemPathsRecord

const AGENT_BACKUP_PATHS = {
  agentBackupStagingDir: (agentBackupId: AgentBackupId) => ({
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(AGENT_BACKUP_STAGING_DIR, `${agentBackupId}`),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  }),
  agentBackupStagingFile: (agentBackupId: AgentBackupId) => ({
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(
      AGENT_BACKUP_STAGING_DIR,
      `${agentBackupId}`,
      'agent-backup.age'
    ),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  }),
  agentBackupStagingRootDir: {
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: AGENT_BACKUP_STAGING_DIR,
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },
} satisfies FileSystemPathsRecord

const TENANT_PATHS = {
  tenantAppDir: (tenantId: Tenant['id']) => ({
    owner: {
      groupName: createTenantUserName(tenantId),
      userName: createTenantUserName(tenantId),
    },
    path: join(TENANTS_DIR, `${tenantId}`, 'app'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  }),

  tenantBackupDir: (tenantId: Tenant['id'], backupId: Backup['id']) => ({
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(TENANTS_DIR, `${tenantId}`, 'backups', `${backupId}`),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  }),

  tenantBackupFile: (tenantId: Tenant['id'], backupId: Backup['id']) => ({
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(
      TENANTS_DIR,
      `${tenantId}`,
      'backups',
      `${backupId}`,
      'backup.age'
    ),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  }),

  tenantBackupsDir: (tenantId: Tenant['id']) => ({
    owner: {
      groupName: AGENT_GROUP_NAME,
      userName: AGENT_USER_NAME,
    },
    path: join(TENANTS_DIR, `${tenantId}`, 'backups'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  }),

  tenantDir: (tenantId: Tenant['id']) => ({
    owner: {
      groupName: 'root',
      userName: 'root',
    },
    path: join(TENANTS_DIR, `${tenantId}`),
    permissions: {
      group: Permission.None,
      others: Permission.Execute, // allow tenants to reach their own directories, but not list them
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  }),

  tenantLicenseFile: (tenantId: Tenant['id']) => ({
    owner: {
      groupName: createTenantUserName(tenantId),
      userName: AGENT_USER_NAME,
    },
    path: join(TENANTS_DIR, tenantId, 'license.json'),
    permissions: {
      group: Permission.Read,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  }),

  tenantProxyServerSecretFile: (tenantId: Tenant['id']) => ({
    owner: {
      groupName: 'root',
      userName: 'root',
    },
    path: join(TENANTS_DIR, tenantId, 'proxy-server-secret'),
    permissions: {
      group: Permission.None,
      others: Permission.None,
      owner: Permission.ReadWrite,
    },
    type: 'file',
  }),

  tenantsDir: {
    owner: {
      groupName: 'root',
      userName: 'root',
    },
    path: TENANTS_DIR,
    permissions: {
      group: Permission.None,
      others: Permission.Execute, // allow tenants to reach their own directories, but not list them
      owner: Permission.ReadWriteExecute,
    },
    type: 'directory',
  },
} satisfies FileSystemPathsRecord

export const FILE_SYSTEM_ENTRIES = {
  agent: AGENT_STATE_PATHS,
  agentBackup: AGENT_BACKUP_PATHS,
  agentConfig: AGENT_CONFIG_PATHS,
  agentInstallation: AGENT_INSTALLATION_PATHS,
  base: BASE_PATHS,
  caddy: CADDY_PATHS,
  tenants: TENANT_PATHS,
} as const
