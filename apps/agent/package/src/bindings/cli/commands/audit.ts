import { Command } from 'commander'
import type { Context } from '#agent/library/context/index.js'
import type { Library } from '#agent/library/services/index.js'
import { callService } from '../helper/call-service.js'
import { formatAudit } from '../helper/format-logs.js'

export const createAuditsCommand = (lib: Library, ctx: Context) => {
  return new Command()
    .command('audits')
    .description('show latest audits')
    .action(async () => {
      const { logger } = ctx

      const audits = await callService(ctx, () => lib.auditService.list())

      audits.forEach((audit) => {
        logger.info(formatAudit(audit))
      })
    })
}
