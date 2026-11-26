import { chalk } from '@repo/logger/chalk.js'
import { createFingerPrintHash } from '#api/helper/fingerprint.js'
import { PermissionManager } from '../auth/permission-manager.js'
import { type AppPermission, appPermissions } from '../auth/permissions.js'
import type { Context } from '../context/index.js'
import type { HTTPRequestContext } from '../context/request-context.js'
import type { AuditAction } from '../entites/audit/actions.js'
import type { Audit, EntityType } from '../entites/audit/audit.js'
import type { User } from '../entites/user/user.js'

export class Service {
  public constructor(protected ctx: Context) {
    this.ctx = ctx
  }

  protected getSessionUser():
    | NonNullable<HTTPRequestContext['session']>['user']
    | null {
    const requestContext = this.ctx.getRequestContext()
    if (requestContext.entrypoint === 'http') {
      return requestContext.session?.user ?? null
    }
    return null
  }

  protected get permissions(): PermissionManager<AppPermission> {
    const user = this.getSessionUser()
    return new PermissionManager(appPermissions, user)
  }

  protected isAdmin(): boolean {
    const user = this.getSessionUser()
    return user?.roles.includes('ADMIN') ?? false
  }

  protected async audit(
    msg: string,
    log: {
      action: AuditAction
      entityId: string | null
      entityType: EntityType | null
      actionUserId?: User['id'] | null
    }
  ): Promise<Audit> {
    const reqCtx = this.ctx.getRequestContext()

    const layer = reqCtx.service
      ? `service.${reqCtx.service.name}.${reqCtx.service.method}`
      : 'unknown'

    const userId =
      reqCtx.entrypoint === 'http' ? reqCtx.session?.user.id || null : null
    const ipAddress = reqCtx.entrypoint === 'http' ? reqCtx.ipAddress : null
    const userAgent = reqCtx.entrypoint === 'http' ? reqCtx.userAgent : null

    const audit = await this.ctx.store.audits.create({
      action: log.action,
      actionUserId: log.actionUserId ?? userId,
      entityId: log.entityId,
      entityType: log.entityType,
      entrypoint: reqCtx.entrypoint,
      ipAddressHash: ipAddress ? createFingerPrintHash(ipAddress) : null,
      layer,
      userAgentHash: userAgent ? createFingerPrintHash(userAgent) : null,
    })

    this.ctx.logger.info(`${msg} ${chalk.dim(`(${layer})`)}`)

    return audit
  }
}
