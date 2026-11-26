import { IntervalRunner, tryCatch } from '@repo/utils'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'

export const runTasks = async (
  ctx: Context,
  lib: Library
): Promise<() => void> => {
  const settings = await ctx.store.settings.get()

  if (settings.desiredState !== 'running') {
    ctx.logger.info('Server agent is not set to running, skipping start')
    return async () => {}
  }

  const heartBeatTask = new IntervalRunner(
    settings.heartbeatIntervalSeconds * 1000,
    async () => {
      await ctx.privilegedHelper.sendHeartbeat()
    }
  )

  const backupTask = new IntervalRunner(
    1000 * 60 * 60, // 1 hour
    async () => {
      const tenantBackups = await tryCatch(() =>
        lib.tenantBackupService.createTenantBackups()
      )

      if (tenantBackups.error) {
        ctx.logger.error(
          'Failed to create tenant backups:',
          tenantBackups.error
        )
      }

      const agentBackup = await tryCatch(() =>
        lib.agentBackupService.createDailyBackup()
      )

      if (agentBackup.error) {
        ctx.logger.error('Failed to create agent backup:', agentBackup.error)
      }
    }
  )

  const cleanUpTask = new IntervalRunner(
    1000 * 60 * 60 * 12, // 12 hours
    async () => {
      await lib.tenantBackupService.cleanUp()
      await lib.tenantService.cleanUp()
      await lib.systemService.cleanUp()
    }
  )

  const fetchLicenseTask = new IntervalRunner(
    1000 * 60 * 60 * 24, // 24 hours
    async () => {
      await tryCatch(() => lib.licenseService.fetch())
    }
  )

  cleanUpTask.start()
  backupTask.start()
  heartBeatTask.start()
  fetchLicenseTask.start()

  await ctx.store.audits.create({
    action: {
      result: {
        type: 'success',
      },
      type: 'agent.service.start',
    },
    entityId: null,
    entityType: null,
    entrypoint: 'cli',
  })

  return async () => {
    cleanUpTask.stop()
    backupTask.stop()
    heartBeatTask.stop()
    fetchLicenseTask.stop()

    await ctx.store.audits.create({
      action: {
        result: {
          type: 'success',
        },
        type: 'agent.service.stop',
      },
      entityId: null,
      entityType: null,
      entrypoint: 'cli',
    })
  }
}
