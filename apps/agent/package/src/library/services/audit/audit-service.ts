import { Service } from '../service.js'
import { type AuditOutput, AuditOutputSchema } from './dto/output.js'

export class AuditService extends Service {
  public async list(): Promise<AuditOutput[]> {
    const audits = await this.ctx.store.audits.getAll({
      limit: 100,
      offset: 0,
    })

    return AuditOutputSchema.array().decode(
      audits
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
        .map((audit) => ({
          action: audit.action,
          createdAt: audit.createdAt.toISOString(),
          entityId: audit.entityId,
          entityType: audit.entityType,
          entrypoint: audit.entrypoint,
          id: audit.id,
        }))
    )
  }
}
