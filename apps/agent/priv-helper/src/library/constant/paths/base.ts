import { join } from 'node:path'

// This is the directory where the agent is installed, and where the agent's binaries and other necessary files are located.
export const FG_INSTALLATION_DIR = '/opt/finalgrade'

// This is the directory where the agent stores its configuration files, such as the main configuration file and any other necessary configuration files.
export const FG_CONFIG_DIR = '/etc/finalgrade'

// This is the root directory where the agent stores its data, and other necessary files.
export const FG_ROOT_DIR = '/var/lib/finalgrade'

// This is the directory where the agent stores its log files, such as the main log file and any other necessary log files.
export const FG_AGENT_LOG_DIR = '/var/log/finalgrade-agent'

export const APP_INSTALLATION_ROOT_DIR = join(FG_INSTALLATION_DIR, 'apps')

// scratch space of the unprivileged build user, see library/helper/linux/app-build.ts
export const APP_BUILD_ROOT_DIR = join(FG_ROOT_DIR, 'build')

export const AGENT_STATE_DIR = join(FG_ROOT_DIR, 'agent')
export const AGENT_TEMP_DIR = join(AGENT_STATE_DIR, 'temp')

export const TENANTS_DIR = join(FG_ROOT_DIR, 'tenants')

// agent backups only live here temporarily, the archive is stored on S3
export const AGENT_BACKUP_STAGING_DIR = join(AGENT_TEMP_DIR, 'agent-backups')
