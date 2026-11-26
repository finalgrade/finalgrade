import { basename } from 'node:path'
import { FILE_SYSTEM_ENTRIES } from '@repo/priv-helper/library/constant/paths/filesystem-entries.js'
import { AGENT_VERSION } from '@repo/priv-helper/library/constant/version.js'
import type { AgentBackupId } from '@repo/priv-helper/library/entites/agent-backup/agent-backup-id.js'
import { createBackupId } from '@repo/priv-helper/library/entites/backup/backup-id.js'
import type { Tenant } from '@repo/priv-helper/library/entites/tenant/tenant.js'
import type { AgePrivateIdentity } from '@repo/priv-helper/library/helper/age/types.js'
import { ensureFileSystemEntry } from '@repo/priv-helper/library/helper/create-filesystem-entry.js'
import {
  isNewerCalVer,
  runBatchesInSequence,
  SystemError,
  tryCatch,
} from '@repo/utils'
import { remove } from 'fs-extra/esm'
import { S3BackupStorage } from '../../helper/s3-backup-storage.js'
import { Service } from '../service.js'
import { type S3AgentBackup, S3AgentBackupSchema } from './dto/backup.js'
import type { AgentBackupOutput } from './dto/output.js'

type AgentBackupStorage = S3BackupStorage<S3AgentBackup, 'id'>

export class AgentBackupService extends Service {
  private async getS3Client(): Promise<AgentBackupStorage | null> {
    const agentSecrets = await this.ctx.store.secrets.agent.get()
    const { agentBackup_s3Config } = await this.ctx.store.settings.get()

    const credentials = agentSecrets?.agentBackupS3Secrets

    if (
      !credentials?.accessKeyId ||
      !credentials?.secretAccessKey ||
      !agentBackup_s3Config?.bucketName ||
      !agentBackup_s3Config?.endpoint
    ) {
      return null
    }

    return new S3BackupStorage({
      accessKeyId: credentials.accessKeyId,
      bucketName: agentBackup_s3Config.bucketName,
      endpoint: agentBackup_s3Config.endpoint,
      keyFields: ['id'],
      keyPrefix: agentBackup_s3Config.prefix,
      metadataSchema: S3AgentBackupSchema,
      rootDir: 'agent-backups',
      secretAccessKey: credentials.secretAccessKey,
    })
  }

  private async requireS3Client(): Promise<AgentBackupStorage> {
    const s3Client = await this.getS3Client()

    if (!s3Client) {
      throw new SystemError(
        'The S3 config for agent backups is incomplete. Run "agent-backup s3-config" first.',
        'BAD_REQUEST'
      )
    }

    return s3Client
  }

  public async hasS3Config(): Promise<boolean> {
    using s3Client = await this.getS3Client()

    return s3Client !== null
  }

  public async hasMasterPublicRecipient(): Promise<boolean> {
    return this.ctx.privilegedHelper.hasMasterPublicRecipient()
  }

  public async list(): Promise<AgentBackupOutput[]> {
    using s3Client = await this.requireS3Client()

    const backups = await s3Client.list()

    if (backups.length >= 1000) {
      this.ctx.logger.warn(
        `There are ${backups.length} agent backups in S3. Consider deleting old ones to avoid hitting the listing limit.`
      )
    }

    return backups
      .filter((backup) => !isNewerCalVer(backup.agentVersion, AGENT_VERSION))
      .map((backup) => ({
        agentVersion: backup.agentVersion,
        createdAt: backup.createdAt,
        id: backup.id,
      }))
  }

  public async create(): Promise<AgentBackupOutput> {
    using s3Client = await this.requireS3Client()

    return this.createWithClient(s3Client)
  }

  // does nothing, if there is already a backup for today or the backup is not configured yet
  public async createDailyBackup(): Promise<void> {
    using s3Client = await this.getS3Client()

    if (!s3Client) {
      this.ctx.logger.warn(
        'S3 config for agent backups is incomplete. Skipping agent backup.'
      )
      return
    }

    if (!(await this.hasMasterPublicRecipient())) {
      this.ctx.logger.warn(
        'Master public recipient is missing. Skipping agent backup.'
      )
      return
    }

    // backup ids start with the (UTC) creation date
    const today = createBackupId().split('_')[0]

    const keys = await s3Client.listKeys()

    if (keys.some(({ id }) => id.startsWith(today))) {
      this.ctx.logger.info(
        'Agent backup already exists for today. Skipping agent backup creation.'
      )
      return
    }

    await this.createWithClient(s3Client)
  }

  private async createWithClient(
    s3Client: AgentBackupStorage
  ): Promise<AgentBackupOutput> {
    const agentBackupId = createBackupId() as string as AgentBackupId
    const stagingDir =
      FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingDir(agentBackupId)

    await using cleanup = new AsyncDisposableStack()

    cleanup.defer(async () => {
      await remove(stagingDir.path)
    })

    const created = await tryCatch(() =>
      this.ctx.privilegedHelper.createAgentBackup({ agentBackupId })
    )

    // the helper audits its own failures
    if (created.error) {
      throw created.error
    }

    const backup = {
      agentVersion: created.value.agentVersion,
      createdAt: created.value.createdAt,
      id: agentBackupId,
    }

    const uploaded = await tryCatch(() =>
      s3Client.upload({
        encryptedFilePath:
          FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingFile(agentBackupId)
            .path,
        metadata: backup,
      })
    )

    if (uploaded.error) {
      await this.audit(`Failed to upload agent backup ${agentBackupId} to S3`, {
        action: {
          result: {
            reason: { type: 'upload-failed' },
            type: 'failure',
          },
          type: 'agent.backup.remote-upload',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw uploaded.error
    }

    await this.audit(`Uploaded agent backup ${agentBackupId} to S3`, {
      action: {
        result: { type: 'success' },
        type: 'agent.backup.remote-upload',
      },
      entityId: agentBackupId,
      entityType: 'agent-backup',
    })

    return backup
  }

  /**
   * Downloads the agent backup from S3, restores the agent state with the privileged helper and provisions
   * the restored tenants. Returns the ids of all tenants that are active again.
   */
  public async restore({
    agentBackupId,
    privateIdentity,
  }: {
    agentBackupId: AgentBackupId
    privateIdentity: AgePrivateIdentity
  }): Promise<Tenant['id'][]> {
    using s3Client = await this.requireS3Client()

    const stagingDir =
      FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingDir(agentBackupId)

    await using cleanup = new AsyncDisposableStack()

    cleanup.defer(async () => {
      await remove(stagingDir.path)
    })

    await ensureFileSystemEntry(FILE_SYSTEM_ENTRIES.agent.tempDir)
    await ensureFileSystemEntry(
      FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingRootDir
    )
    await ensureFileSystemEntry(stagingDir)

    const downloaded = await tryCatch(async () => {
      await s3Client.download({
        fileName: basename(
          FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingFile(agentBackupId)
            .path
        ),
        key: { id: agentBackupId },
        outDir: stagingDir.path,
      })

      await ensureFileSystemEntry(
        FILE_SYSTEM_ENTRIES.agentBackup.agentBackupStagingFile(agentBackupId)
      )
    })

    if (downloaded.error) {
      await this.audit(`Failed to download agent backup ${agentBackupId}`, {
        action: {
          result: {
            reason: { type: 'download-failed' },
            type: 'failure',
          },
          type: 'agent.backup.remote-download',
        },
        entityId: agentBackupId,
        entityType: 'agent-backup',
      })

      throw downloaded.error
    }

    await this.audit(`Downloaded agent backup ${agentBackupId} from S3`, {
      action: {
        result: { type: 'success' },
        type: 'agent.backup.remote-download',
      },
      entityId: agentBackupId,
      entityType: 'agent-backup',
    })

    // the helper audits its own failures
    await this.ctx.privilegedHelper.restoreAgentBackup({
      agentBackupId,
      masterPrivateIdentity: privateIdentity,
    })

    const tenants = await this.ctx.store.tenants.getAll()

    // the helper rewrites shared config (proxy, units),
    // so tenants are provisioned one after another
    return runBatchesInSequence(
      tenants,
      async ([tenant]) => {
        const result = await tryCatch(() =>
          this.ctx.privilegedHelper.provideTenant(tenant.id)
        )

        if (result.error) {
          this.ctx.logger.error(
            `Failed to provision restored tenant ${tenant.id}: ${result.error.message}`
          )
          return []
        }

        return [tenant.id]
      },
      1
    )
  }
}
