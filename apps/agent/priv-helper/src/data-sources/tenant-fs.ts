import { type ChildProcessWithoutNullStreams, spawn } from 'node:child_process'
import { dirname } from 'node:path'
import { PassThrough } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { runCommand } from '@repo/utils/node'
import { BIN } from '#priv-helper/library/constant/bin.js'
import { createTenantUserName } from '#priv-helper/library/constant/user.js'
import type { TenantFs } from '#priv-helper/library/context/tenant-fs.js'
import type { Tenant } from '#priv-helper/library/entites/tenant/tenant.js'
import { getGid, getUid } from '#priv-helper/library/helper/linux/commands.js'

const buildTenantCommand = async ({
  args,
  command,
  tenantId,
}: {
  tenantId: Tenant['id']
  command: string
  args: string[]
}): Promise<{ command: string; args: string[] }> => {
  const userName = createTenantUserName(tenantId)

  const [uid, gid] = await Promise.all([getUid(userName), getGid(userName)])

  // uid/gid 0 would silently turn this into a root operation
  if (!uid || !gid) {
    throw new Error(`No unprivileged user/group found for tenant ${tenantId}`)
  }

  return {
    args: [
      `--reuid=${uid}`,
      `--regid=${gid}`,
      '--clear-groups',
      '--no-new-privs',
      '--',
      command,
      ...args,
    ],
    command: BIN.setpriv,
  }
}

const execAsTenant = async ({
  args,
  command,
  tenantId,
}: {
  tenantId: Tenant['id']
  command: string
  args: string[]
}): Promise<string> => {
  return runCommand(await buildTenantCommand({ args, command, tenantId }))
}

const spawnAsTenant = async ({
  args,
  command,
  tenantId,
}: {
  tenantId: Tenant['id']
  command: string
  args: string[]
}): Promise<{
  child: ChildProcessWithoutNullStreams
  exit: Promise<void>
}> => {
  const tenantCommand = await buildTenantCommand({ args, command, tenantId })

  const child = spawn(tenantCommand.command, tenantCommand.args, {
    env: {},
    shell: false,
    stdio: 'pipe',
    windowsHide: true,
  })

  let stderr = ''

  child.stderr.on('data', (data: Buffer) => {
    stderr += data.toString()
  })

  const exit = new Promise<void>((resolve, reject) => {
    child.once('error', reject)
    child.once('close', (code) => {
      if (code === 0) {
        resolve()
        return
      }

      reject(new Error(`Process exited with code ${code}\n${stderr}`))
    })
  })

  return { child, exit }
}

export const createTenantFs = (): TenantFs => {
  return {
    clearDir: async ({ tenantId, dirPath }) => {
      // the directory itself lives in a root-owned parent,
      // so only its content can be removed by the tenant
      await execAsTenant({
        args: [dirPath, '-mindepth', '1', '-delete'],
        command: BIN.find,
        tenantId,
      })
    },

    listFiles: async ({ tenantId, dirPath }) => {
      const output = await execAsTenant({
        args: [
          dirPath,
          '-mindepth',
          '1',
          '-maxdepth',
          '1',
          '-type',
          'f', // only files, no directories
          '-printf',
          '%f\\0', // null-separated output to avoid issues with spaces in filenames
        ],
        command: BIN.find,
        tenantId,
      })

      return output.split('\0').filter((name) => name.length > 0)
    },

    readFile: async ({ tenantId, filePath }) => {
      const { child, exit } = await spawnAsTenant({
        args: ['--', filePath],
        command: BIN.cat,
        tenantId,
      })

      child.stdin.end()

      const output = new PassThrough()

      // end the stream only after a clean exit, otherwise a failed read would look like a short file
      child.stdout.pipe(output, { end: false })
      exit.then(
        () => output.end(),
        (error) => output.destroy(error)
      )
      output.once('close', () => child.kill())

      return output
    },

    remove: async ({ tenantId, path }) => {
      await execAsTenant({
        args: ['-rf', '--', path],
        command: BIN.rm,
        tenantId,
      })
    },

    writeFile: async ({ tenantId, filePath, source }) => {
      await execAsTenant({
        args: ['-p', '-m', '0700', '--', dirname(filePath)],
        command: BIN.mkdir,
        tenantId,
      })

      const { child, exit } = await spawnAsTenant({
        args: ['--', filePath],
        command: BIN.tee,
        tenantId,
      })

      child.stdout.resume()

      await Promise.all([pipeline(source, child.stdin), exit])
    },
  }
}
