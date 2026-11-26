import type { Context } from '../context/index.js'
import type { AuditAction } from '../entites/audit/actions.js'
import type { Audit, EntityType } from '../entites/audit/audit.js'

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

    return audit
  }
}
