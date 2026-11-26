import type { AuditAction } from '#api/library/entites/audit/actions.js'
import { getAuditActionSeverity } from '#api/library/entites/audit/severity.js'
import { Service } from '../service.js'
import type { AuditOutput, ListAuditInput } from './dto/output.js'

export class AuditService extends Service {
  public async list(input: ListAuditInput): Promise<AuditOutput[]> {
    const audits = await this.ctx.store.audits.getAll({
      limit: input.limit,
      offset: input.offset,
    })

    return audits.map((audit) => ({
      action: audit.action,
      actionUserId: audit.actionUserId,
      entityId: audit.entityId,
      entityType: audit.entityType,
      entrypoint: audit.entrypoint,
      id: audit.id.toString(),
      ipAddressHash: audit.ipAddressHash,
      layer: audit.layer,
      severity: getAuditActionSeverity(audit.action as AuditAction),
      timestamp: audit.createdAt.getTime(),
      userAgentHash: audit.userAgentHash,
    }))
  }
}
