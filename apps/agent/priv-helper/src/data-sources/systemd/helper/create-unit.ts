import { merge, type RequireSome } from '@repo/utils'

interface SystemUnitConfig {
  cwd: string
  readWritePaths: string[]
  description: string
  execStart: string
  execStartPre: string
  userName: string
  groupName: string
  type: 'simple' | 'oneshot'
  noNewPrivileges: boolean
  emptyCapabilityBoundingSet: boolean
  ipAddressDeny: boolean
  emptyAmbientCapabilities: boolean
  environmentVariables: Record<string, string>
  loadCredentials: string[]
  restartPreventExitStatus: number
}

export type SystemUnitConfigInput = RequireSome<
  SystemUnitConfig,
  | 'cwd'
  | 'description'
  | 'execStart'
  | 'userName'
  | 'groupName'
  | 'readWritePaths'
>

export const buildSystemdUnitFileContent = (
  input: SystemUnitConfigInput
): string => {
  const args: SystemUnitConfig = merge(
    {
      cwd: '',
      description: '',
      emptyAmbientCapabilities: true,
      emptyCapabilityBoundingSet: true,
      environmentVariables: {},
      execStart: '',
      execStartPre: '',
      groupName: '',
      ipAddressDeny: true,
      loadCredentials: [],
      noNewPrivileges: true,
      readWritePaths: [],
      restartPreventExitStatus: 78,
      type: 'simple',
      userName: '',
    } satisfies SystemUnitConfig,
    input
  )

  const envVars = `
${
  args.environmentVariables
    ? Object.entries(args.environmentVariables)
        .map(([key, value]) => `Environment=${key}=${value}`)
        .join('\n')
    : ''
}
`

  const security = `
# RAM
MemoryAccounting=yes
MemoryMax=1024M

# CPU
CPUAccounting=yes
CPUQuota=100%

# Process / Threads
TasksAccounting=yes
TasksMax=512

# open files
LimitNOFILE=8192

# OOM-Policy
OOMPolicy=stop

# Logs
LogRateLimitIntervalSec=30s
LogRateLimitBurst=500

# ip
${args.ipAddressDeny ? 'IPAddressDeny=any' : ''}
${args.ipAddressDeny ? 'IPAddressAllow=127.0.0.1' : ''}
${args.ipAddressDeny ? 'IPAddressAllow=::1' : ''}

# set Capabilities
${args.emptyCapabilityBoundingSet ? 'CapabilityBoundingSet=' : ''}
${args.emptyAmbientCapabilities ? 'AmbientCapabilities=' : ''}

ReadWritePaths=${args.readWritePaths.join(' ')}
NoNewPrivileges=${args.noNewPrivileges ? 'yes' : 'no'}
PrivateTmp=yes
PrivateDevices=yes
DeviceAllow=
ProtectSystem=strict
ProtectHome=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectKernelLogs=yes
ProtectControlGroups=yes
RestrictSUIDSGID=yes
UMask=0077
RestrictRealtime=yes
LockPersonality=yes
ProtectClock=yes
ProtectHostname=yes
SystemCallArchitectures=native

RemoveIPC=yes
PrivateMounts=yes
ProtectProc=invisible
ProcSubset=pid
RestrictNamespaces=yes
PrivateUsers=yes

RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
SystemCallFilter=@system-service
SystemCallFilter=~@privileged @resources @mount @debug @module @clock @reboot @swap @raw-io @cpu-emulation @obsolete
  `

  // Create the systemd service file
  const startServiceFileContent = `
[Unit]
Description=${args.description}
After=network.target

[Service]
User=${args.userName}
Group=${args.groupName}
Type=${args.type}
ExecStart=${args.execStart}
${args.execStartPre ? `ExecStartPre=${args.execStartPre}` : ''}
WorkingDirectory=${args.cwd}
${args.loadCredentials.map((credential) => `LoadCredential=${credential}`).join('\n')}

# Restart policy
${args.type === 'oneshot' ? 'Restart=no' : 'Restart=always'}
RestartPreventExitStatus=${args.restartPreventExitStatus}

# Logs via journalctl
StandardOutput=journal

${envVars}

${security}

[Install]
WantedBy=multi-user.target
`

  return startServiceFileContent
}
