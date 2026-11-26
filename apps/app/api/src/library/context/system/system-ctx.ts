import EventEmitter from 'node:events'
import os from 'node:os'
import { join, resolve } from 'node:path'
import {
  type LogLevelName,
  LogLevelNameSchema,
} from '@repo/logger/types/level.js'
import {
  FRONTEND_ROOT_DIR,
  TEMPLATES_ROOT_DIR,
} from '@repo/repo-utils/paths.js'
import { type CalVer, CalVerSchema, VersionedSchema } from '@repo/utils'
import { ConfigFile } from '@repo/utils/node'
import { ensureDirSync } from 'fs-extra/esm'
import z from 'zod'
import { IS_DEV } from '#api/constants/dev.js'
import { APP_EXIT_CODES } from '#api/constants/process.js'
import { LockFile } from '#api/helper/lockfile.js'
import {
  type SnapshotId,
  SnapshotIdSchema,
} from '#api/library/entites/snapshot/snapshot.js'
import { type User, UserIdSchema } from '#api/library/entites/user/user.js'
import { type AppPaths, createAppPaths } from './create-app-paths.js'

export const SystemConfigSchema = z.object({
  appRootDir: z.string().nullable(),
  appVersion: CalVerSchema,
  licenseTokenFilePath: z.string(),
  logLevel: LogLevelNameSchema,
  port: z.number().int().min(1).max(65535),
  proxyServerSecret: z.string(),
  schoolId: z.string(),
})

export type SystemConfig = z.infer<typeof SystemConfigSchema>

export interface SystemContextOptions {
  config?: Partial<SystemConfig>
  frontendDir?: string
  builtInTemplatesDir?: string
}

interface SystemEvents {
  closeDatabase: [() => void]
  shutdown: [next: () => void]
}

const PendingSnapshotRestoreSchema = new VersionedSchema(
  'v1',
  z.object({
    restoredAt: z.iso.datetime(),
    snapshotId: SnapshotIdSchema,
    userId: UserIdSchema,
  })
)

export class SystemContext {
  public readonly appRootDir: string // root dir of the app

  public paths: AppPaths

  public readonly appVersion: CalVer

  public readonly frontendDir: string

  public readonly builtInTemplatesDir: string

  public readonly proxyServerSecret: string

  public readonly licenseFilePath: string

  public readonly port: number

  public readonly schoolId: string
  public readonly logLevel: LogLevelName

  public events = new EventEmitter<SystemEvents>()

  private config: SystemConfig

  private serverLockFile: LockFile

  private maintenanceLockFile: LockFile

  private pendingRestoreFile: ConfigFile<
    typeof PendingSnapshotRestoreSchema.currentSchema
  >

  public constructor(options: SystemContextOptions) {
    this.config = SystemConfigSchema.parse({
      ...options.config,
    } satisfies Partial<SystemConfig>)

    this.port = this.config.port || 3000
    this.schoolId = this.config.schoolId
    this.logLevel = this.config.logLevel
    this.appVersion = this.config.appVersion
    this.proxyServerSecret = this.config.proxyServerSecret
    this.licenseFilePath = this.config.licenseTokenFilePath

    this.appRootDir = resolve(
      options.config?.appRootDir || join(os.homedir(), '.finalgrade-app')
    )

    this.paths = createAppPaths(this.appRootDir)
    this.builtInTemplatesDir = IS_DEV
      ? TEMPLATES_ROOT_DIR
      : options.builtInTemplatesDir || ''

    this.frontendDir = IS_DEV
      ? join(FRONTEND_ROOT_DIR, 'public')
      : options.frontendDir || ''

    // ensure dirs
    ensureDirSync(this.appRootDir)
    ensureDirSync(this.paths.appDataDir)
    ensureDirSync(this.paths.logDir)
    ensureDirSync(this.paths.uploadDir)
    ensureDirSync(this.paths.appTemplateDir)

    ensureDirSync(this.paths.backupStagingDir)

    ensureDirSync(this.paths.backupSnapshotDir)
    ensureDirSync(this.paths.tempDir)

    // meaning: an exclusive maintenance operation is running (e.g. backup, restore, update)
    // the server is not allowed to start
    this.maintenanceLockFile = new LockFile(
      join(this.paths.rootDir, 'maintenance.lock')
    )

    // meaning: the server is running and the database is open
    this.serverLockFile = new LockFile(join(this.paths.rootDir, 'server.lock'))

    this.pendingRestoreFile = new ConfigFile({
      filePath: join(this.paths.rootDir, 'pending-restore.json'),
      schema: PendingSnapshotRestoreSchema,
    })
  }

  public async shutdown(options?: { preventRestart?: boolean }): Promise<void> {
    // biome-ignore lint/suspicious/noShadow: false positive
    await new Promise<void>((resolve) => {
      this.events.emit('shutdown', () => {
        resolve()
      })
    })

    setTimeout(async () => {
      process.exit(
        options?.preventRestart
          ? APP_EXIT_CODES.DO_NOT_RESTART
          : APP_EXIT_CODES.OK
      )
    }, 1000)
  }

  public async isMaintenanceModeActive(): Promise<boolean> {
    return this.maintenanceLockFile.isLocked()
  }

  public async setMaintenanceMode(value: boolean): Promise<void> {
    if (value) {
      await this.maintenanceLockFile.lock()
    } else {
      await this.maintenanceLockFile.unlock()
    }
  }

  public async closeDatabase(): Promise<void> {
    // biome-ignore lint/suspicious/noShadow: false positive
    await new Promise<void>((resolve) => {
      this.events.emit('closeDatabase', () => {
        resolve()
      })
    })

    if (IS_DEV) {
      return
    }

    await this.serverLockFile.unlock()
  }

  public async isServerRunning(): Promise<boolean> {
    if (IS_DEV) {
      return true
    }

    return this.serverLockFile.isLocked()
  }

  public async setServerRunning(value: boolean): Promise<void> {
    if (IS_DEV) {
      return
    }

    if (value) {
      await this.serverLockFile.lock()
    } else {
      await this.serverLockFile.unlock()
    }
  }

  public async writePendingRestoreAudit({
    snapshotId,
    userId,
  }: {
    snapshotId: SnapshotId
    userId: User['id']
  }): Promise<void> {
    await this.pendingRestoreFile.write({
      restoredAt: new Date().toISOString(),
      snapshotId,
      userId,
    })
  }

  public async readPendingRestore(): Promise<{
    snapshotId: SnapshotId
    restoredAt: Date
    userId: User['id']
  } | null> {
    const content = await this.pendingRestoreFile.read().catch(() => null)

    if (!content) {
      return null
    }

    return {
      restoredAt: new Date(content.restoredAt),
      snapshotId: content.snapshotId,
      userId: content.userId,
    }
  }

  public async clearPendingRestore(): Promise<void> {
    await this.pendingRestoreFile.delete()
  }
}
