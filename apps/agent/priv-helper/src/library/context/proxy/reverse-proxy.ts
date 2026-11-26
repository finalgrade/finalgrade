import { stat, writeFile } from 'node:fs/promises'
import type { AppContract } from '@repo/app-contracts/app-contract.js'
import { sleep, tryCatch } from '@repo/utils'
import { runCommand } from '@repo/utils/node'
import { move, remove } from 'fs-extra/esm'
import { BIN } from '../../constant/bin.js'
import { FILE_SYSTEM_ENTRIES } from '../../constant/paths/filesystem-entries.js'
import { ensureFileSystemEntry } from '../../helper/create-filesystem-entry.js'
import type { SystemContext } from '../system.js'

interface ProxyTarget {
  contract: AppContract
  slug: string
  port: number
  proxyServerSecret: string
}

export interface CaddyProxyConfig {
  targets: ProxyTarget[]
  domain: string
}

const ADMIN_SOCKET_PATH = '/run/caddy/admin.sock'
const ADMIN_SOCKET_ADDRESS = `unix/${ADMIN_SOCKET_PATH}`
const UPSTREAM_DIAL_TIMEOUT = '5s'
const UPSTREAM_RESPONSE_HEADER_TIMEOUT = '5s'

// Caddy creates and owns the admin socket itself once it binds to it, so we
// only ever wait for it to appear instead of setting permissions ourselves.
const ADMIN_SOCKET_POLL_ATTEMPTS = 20
const ADMIN_SOCKET_POLL_INTERVAL_MS = 250

const adminSocketExists = async (): Promise<boolean> => {
  const result = await tryCatch(() => stat(ADMIN_SOCKET_PATH))

  return result.error === null
}

export class CaddyProxy {
  private systemContext: SystemContext

  public constructor(systemContext: SystemContext) {
    this.systemContext = systemContext
  }

  private buildCaddyfileContent(input: CaddyProxyConfig): string {
    return `
{
  admin ${ADMIN_SOCKET_ADDRESS}
  servers {
    timeouts {
      read_body   10s
      read_header 5s
      write       30s
      idle        10m
    }
    max_header_size 16KB
  }
}

${input.targets
  .map((target) => {
    const { contract } = target

    return `
${target.slug}.${input.domain} {
  request_body {
    max_size ${contract.maxRequestBodyBytes}B
  }
  reverse_proxy 127.0.0.1:${target.port} {
    transport http {
      dial_timeout ${UPSTREAM_DIAL_TIMEOUT}
      response_header_timeout ${UPSTREAM_RESPONSE_HEADER_TIMEOUT}
    }
    header_up x-forwarded-for {http.request.remote.host}
    header_up ${contract.proxySecretHeader} ${target.proxyServerSecret}
  }
}
`
  })
  .join('\n')}
`
  }

  // On a fresh install Caddy runs with its package-default Caddyfile, which
  // does not bind the admin API to our unix socket yet. A reload cannot move
  // the admin listener, so we must restart once with a socket-enabled
  // Caddyfile before `update()` can reload against it.
  public async ensureAdminSocketReady(): Promise<void> {
    if (await adminSocketExists()) {
      return
    }

    const caddyFilePath = FILE_SYSTEM_ENTRIES.caddy.caddyFile
    const tempCaddyFilePath = `${caddyFilePath.path}.tmp`

    const caddyFileContent = this.buildCaddyfileContent({
      domain: '',
      targets: [],
    })

    await writeFile(tempCaddyFilePath, caddyFileContent, { encoding: 'utf-8' })

    const validationResult = await tryCatch(() => {
      return runCommand({
        args: ['validate', '--config', tempCaddyFilePath],
        command: BIN.caddy,
      })
    })

    if (validationResult.error) {
      await remove(tempCaddyFilePath)

      throw new Error(
        `Caddyfile validation failed: ${validationResult.error.message}`
      )
    }

    const caddyFileBackupPath = `${caddyFilePath.path}.bak`
    const hadExistingCaddyFile = await tryCatch(() => stat(caddyFilePath.path))

    if (hadExistingCaddyFile.error === null) {
      await move(caddyFilePath.path, caddyFileBackupPath, { overwrite: true })
    }

    await move(tempCaddyFilePath, caddyFilePath.path)
    await ensureFileSystemEntry(caddyFilePath)

    const restartResult = await tryCatch(() => {
      return runCommand({
        args: ['restart', 'caddy'],
        command: BIN.systemctl,
      })
    })

    if (restartResult.error) {
      if (hadExistingCaddyFile.error === null) {
        await move(caddyFileBackupPath, caddyFilePath.path, { overwrite: true })
      }

      throw new Error('Failed to restart Caddy with new configuration:', {
        cause: restartResult.error,
      })
    }

    for (let attempt = 0; attempt < ADMIN_SOCKET_POLL_ATTEMPTS; attempt++) {
      if (await adminSocketExists()) {
        if (hadExistingCaddyFile.error === null) {
          await remove(caddyFileBackupPath)
        }

        return
      }

      await sleep(ADMIN_SOCKET_POLL_INTERVAL_MS)
    }

    throw new Error(
      `Caddy admin socket did not appear at ${ADMIN_SOCKET_PATH} after restart`
    )
  }

  public async update(input: CaddyProxyConfig): Promise<void> {
    await this.ensureAdminSocketReady()

    const caddyFilePath = FILE_SYSTEM_ENTRIES.caddy.caddyFile

    const tempCaddyFilePath = `${FILE_SYSTEM_ENTRIES.caddy.caddyFile.path}.tmp`

    const caddyFileContent = this.buildCaddyfileContent(input)

    await writeFile(tempCaddyFilePath, caddyFileContent, { encoding: 'utf-8' })

    const validationResult = await tryCatch(async () => {
      return await runCommand({
        args: ['validate', '--config', tempCaddyFilePath],
        command: BIN.caddy,
      })
    })

    if (validationResult.error) {
      await remove(tempCaddyFilePath)

      throw new Error(
        `Caddyfile validation failed: ${validationResult.error.message}`
      )
    }

    const caddyFileBackupPath = `${caddyFilePath.path}.bak`
    await move(caddyFilePath.path, caddyFileBackupPath)
    await move(tempCaddyFilePath, caddyFilePath.path)

    await ensureFileSystemEntry(caddyFilePath)

    const result = await tryCatch(async () => {
      return await runCommand({
        args: [
          'reload',
          '--config',
          caddyFilePath.path,
          '--address',
          ADMIN_SOCKET_ADDRESS,
        ],
        command: BIN.caddy,
      })
    })

    if (result.error) {
      await move(caddyFileBackupPath, caddyFilePath.path)

      throw new Error('Failed to reload Caddy with new configuration:', {
        cause: result.error,
      })
    }

    await remove(caddyFileBackupPath)
  }
}
