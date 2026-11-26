import { chown, lstat, mkdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { createNanoId, tryCatch } from '@repo/utils'
import { runCommand } from '@repo/utils/node'
import { remove } from 'fs-extra/esm'
import { BIN } from '../../constant/bin.js'
import { FILE_SYSTEM_ENTRIES } from '../../constant/paths/filesystem-entries.js'
import { BUILD_GROUP_NAME, BUILD_USER_NAME } from '../../constant/user.js'
import { ensureFileSystemEntry } from '../create-filesystem-entry.js'
import { getGid, getUid } from './commands.js'

const STEP_TIMEOUT_MS = 5 * 60 * 1000

export interface AppBuild {
  /** Finished, root-owned and read-only installation. Move it to its final place. */
  appDir: string
  /** Removes the whole build directory. */
  cleanup: () => Promise<void>
}

// The transient unit is stopped when the command exits, so no build process can outlive it
const runSandboxed = async ({
  args,
  buildDir,
  command,
  env,
  workingDirectory,
}: {
  args: string[]
  buildDir: string
  command: string
  env: Record<string, string>
  workingDirectory: string
}): Promise<void> => {
  const unitName = `finalgrade-build-${createNanoId().toLowerCase()}`

  const result = await tryCatch(() =>
    runCommand({
      args: [
        '--quiet',
        '--wait',
        '--collect',
        '--pipe',
        `--unit=${unitName}`,
        `--uid=${BUILD_USER_NAME}`,
        `--gid=${BUILD_GROUP_NAME}`,
        `--working-directory=${workingDirectory}`,
        '--property=NoNewPrivileges=yes',
        '--property=PrivateTmp=yes',
        '--property=PrivateDevices=yes',
        '--property=ProtectHome=yes',
        '--property=ProtectSystem=strict',
        `--property=ReadWritePaths=${buildDir}`,
        '--property=ProtectKernelTunables=yes',
        '--property=ProtectKernelModules=yes',
        '--property=ProtectControlGroups=yes',
        '--property=RestrictSUIDSGID=yes',
        '--property=LockPersonality=yes',
        '--property=MemoryMax=2G',
        '--property=TasksMax=1024',
        `--property=RuntimeMaxSec=${STEP_TIMEOUT_MS / 1000}`,
        ...Object.entries(env).map(
          ([key, value]) => `--setenv=${key}=${value}`
        ),
        '--',
        command,
        ...args,
      ],
      command: BIN.systemdRun,
      timeoutMs: STEP_TIMEOUT_MS + 10_000,
    })
  )

  if (result.error) {
    await tryCatch(() =>
      runCommand({
        args: ['stop', `${unitName}.service`],
        command: BIN.systemctl,
      })
    )

    throw result.error
  }
}

const assertPlainDirectory = async (path: string): Promise<void> => {
  const stats = await lstat(path).catch(() => null)

  if (!stats?.isDirectory()) {
    throw new Error(`Build output is not a plain directory: ${path}`)
  }
}

/**
 * Installs an npm package without ever executing third-party code as root:
 * 1. `npm install --ignore-scripts` as the unprivileged build user
 * 2. only the allowlisted native packages get their lifecycle scripts executed (`npm rebuild`)
 * 3. once all build processes are gone, root takes over ownership and makes the tree read-only
 */
export const buildApp = async ({
  browserCacheDir,
  nativePackages,
  packageName,
  version,
}: {
  browserCacheDir: (appDir: string) => string
  nativePackages: string[]
  packageName: string
  version: string
}): Promise<AppBuild> => {
  const [uid, gid] = await Promise.all([
    getUid(BUILD_USER_NAME),
    getGid(BUILD_GROUP_NAME),
  ])

  // uid/gid 0 would silently turn the build into a root operation
  if (!uid || !gid) {
    throw new Error(
      `No unprivileged build user/group ${BUILD_USER_NAME} found. Run the installation script again.`
    )
  }

  await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.base.appBuildRootDir)

  const buildDir = join(
    FILE_SYSTEM_ENTRIES.base.appBuildRootDir.path,
    createNanoId()
  )
  const appDir = join(buildDir, 'app')
  const homeDir = join(buildDir, 'home')

  const cleanup = async () => {
    await remove(buildDir)
  }

  try {
    await mkdir(buildDir, { mode: 0o700 })
    await chown(buildDir, uid, gid)

    await Promise.all(
      [appDir, homeDir].map(async (dir) => {
        await mkdir(dir, { mode: 0o700 })
        await chown(dir, uid, gid)
      })
    )

    const env = {
      HOME: homeDir,
      npm_config_audit: 'false',
      npm_config_cache: join(homeDir, '.npm'),
      npm_config_fund: 'false',
      npm_config_update_notifier: 'false',
      PATH: '/usr/bin:/bin',
      PUPPETEER_CACHE_DIR: browserCacheDir(appDir),
    }

    await runSandboxed({
      args: [
        'install',
        `${packageName}@${version}`,
        '--ignore-scripts',
        '--prefix',
        appDir,
      ],
      buildDir,
      command: BIN.npm,
      env,
      workingDirectory: appDir,
    })

    await runSandboxed({
      args: ['rebuild', ...nativePackages, '--prefix', appDir],
      buildDir,
      command: BIN.npm,
      env,
      workingDirectory: appDir,
    })

    // the build user could have replaced the directory by a symlink while it was running
    await assertPlainDirectory(appDir)

    const specialEntry = await runCommand({
      args: [
        appDir,
        '(',
        '-perm',
        '/6000',
        '-o',
        '-type',
        'b',
        '-o',
        '-type',
        'c',
        '-o',
        '-type',
        'p',
        '-o',
        '-type',
        's',
        ')',
        '-print',
        '-quit',
      ],
      command: BIN.find,
    })

    if (specialEntry) {
      throw new Error(
        `The build produced a forbidden file (setuid/setgid or device): ${specialEntry}`
      )
    }

    // -h: never follow symlinks created by the build
    await runCommand({
      args: ['-R', '-h', 'root:root', appDir],
      command: BIN.chown,
    })

    await runCommand({
      args: ['-R', 'u=rwX,go=rX', appDir],
      command: BIN.chmod,
    })

    // fails when the output was not produced by the install above
    await stat(join(appDir, 'node_modules', packageName, 'package.json'))

    return { appDir, cleanup }
  } catch (error) {
    await tryCatch(cleanup)

    throw error
  }
}
