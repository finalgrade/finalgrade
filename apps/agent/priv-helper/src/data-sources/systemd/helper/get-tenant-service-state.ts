import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { tryCatch } from '@repo/utils'
import { runCommand } from '@repo/utils/node'
import { BIN } from '#priv-helper/library/constant/bin.js'
import {
  type ServiceState,
  type SystemdProperties,
  SystemdPropertiesSchema,
  type TenantServiceStatus,
} from '#priv-helper/library/entites/tenant/tenant-service-status.js'

const parseSystemdProperties = (output: string): Record<string, string> => {
  const properties: Record<string, string> = {}

  output.split('\n').forEach((line) => {
    const separatorIndex = line.indexOf('=')

    if (separatorIndex <= 0) {
      return
    }

    const key = line.slice(0, separatorIndex)
    const value = line.slice(separatorIndex + 1)

    properties[key] = value
  })

  return properties
}

const mapSystemdState = (properties: SystemdProperties): ServiceState => {
  const { LoadState, ActiveState, SubState } = properties

  if (LoadState !== 'loaded') {
    return 'unknown'
  }

  switch (ActiveState) {
    case 'activating':
    case 'reloading':
      return 'starting'

    case 'deactivating':
      return 'stopping'

    case 'failed':
      return 'failed'

    case 'inactive':
      return 'stopped'

    case 'active':
      return SubState === 'running' ? 'running' : 'unknown'

    default:
      return 'unknown'
  }
}

export async function getSystemdServiceStatus(
  serviceName: string
): Promise<TenantServiceStatus> {
  const unitExistsResult = await tryCatch(() =>
    stat(join('/etc/systemd/system/', serviceName))
  )

  if (unitExistsResult.error) {
    return {
      observedAt: new Date().toISOString(),
      observedState: 'unknown',
      serviceExists: false,
      systemd: null,
    }
  }

  const observedAt = new Date().toISOString()

  const result = await tryCatch(() =>
    runCommand({
      args: [
        'show',
        serviceName,
        '--no-pager',
        '--property=LoadState',
        '--property=ActiveState',
        '--property=SubState',
        '--property=Result',
      ],
      command: BIN.systemctl,
    })
  )

  if (result.error) {
    return {
      observedAt,
      observedState: 'unknown',
      serviceExists: true,
      systemd: null,
    }
  }

  const parsedProperties = parseSystemdProperties(result.value)

  const validation = SystemdPropertiesSchema.safeParse(parsedProperties)

  if (!validation.success) {
    return {
      observedAt,
      observedState: 'unknown',
      serviceExists: true,
      systemd: null,
    }
  }

  return {
    observedAt,
    observedState: mapSystemdState(validation.data),
    serviceExists: true,
    systemd: validation.data,
  }
}
