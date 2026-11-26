import type { AuditAction } from '@repo/priv-helper/library/entites/audit/actions.js'
import type {
  Audit,
  EntityType,
} from '@repo/priv-helper/library/entites/audit/audit.js'
import type { Context } from '../context/index.js'

export class Service {
  public constructor(protected ctx: Context) {
    this.ctx = ctx
  }

  protected async audit(
    msg: string,
    log: {
      action: AuditAction
      entityId: string | null
      entityType: EntityType | null
    }
  ): Promise<Audit> {
    const audit = await this.ctx.store.audits.create({
      action: log.action,
      entityId: log.entityId,
      entityType: log.entityType,
      entrypoint: 'cli',
    })

    this.ctx.logger.info(msg)

    return audit
  }
}
