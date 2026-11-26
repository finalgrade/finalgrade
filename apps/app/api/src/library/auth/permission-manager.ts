import type { Teacher } from '../entites/teacher/teacher.js'
import type { User } from '../entites/user/user.js'
import {
  type UserRole,
  UserRoleArraySchema,
} from '../entites/user/user-roles.js'
import { PermissionDeniedError } from '../errors/access.js'
import type { Library } from '../services/index.js'

// Helper type: only method names
type MethodsOnly<T> = {
  [K in keyof T as T[K] extends (...args: any[]) => any ? K : never]:
    | boolean
    | ((...args: any[]) => boolean)
}

type NonAdminUserRole = Exclude<UserRole, 'ADMIN'>

export type Permission = {
  [R in NonAdminUserRole]: Partial<{
    [K in keyof Library]: Partial<MethodsOnly<Library[K]>>
  }>
}

export interface CtxUser {
  id: User['id']
  roles: User['roles']
  teacherId: Teacher['id'] | null
}

// Helper type: union of all permission values for a given service/method combo across all roles
type PermissionValue<
  P extends Permission,
  S extends keyof Library,
  M extends keyof Library[S],
> = {
  [R in keyof P]: S extends keyof P[R]
    ? M extends keyof P[R][S]
      ? P[R][S][M]
      : never
    : never
}[keyof P]

// Helper type: args for a permission function — empty tuple for boolean permissions
type AllArgsUnion<
  P extends Permission,
  S extends keyof Library,
  M extends keyof Library[S],
> = PermissionValue<P, S, M> extends (...args: infer A) => any ? A : []

export type CheckServicePermissionFn = <S extends keyof Library>(
  service: S,
  method: keyof Library[S]
) => boolean

export type CheckPermissionFn<P extends Permission> = <
  S extends keyof Library,
  M extends keyof Library[S],
>(
  service: S,
  method: M,
  ...args: AllArgsUnion<P, S, M>
) => boolean

export interface PermissionContext {
  user: CtxUser
}

export class PermissionManager<P extends Permission> {
  private user: CtxUser

  private permissions: P

  public constructor(
    getPermissions: (ctx: PermissionContext) => P,
    user: Partial<CtxUser> | null
  ) {
    const userRoles = UserRoleArraySchema.parse([
      'UNAUTHORIZED', // everyone gets this role by default
      ...(user?.roles || []),
    ])

    this.user = {
      id: user?.id || ('anonymous' as User['id']),
      roles: userRoles,
      teacherId: user?.teacherId || null,
    }

    this.permissions = getPermissions({
      user: this.user,
    })
  }

  private lookupPermission(
    service: any,
    method: any
  ): boolean | ((...args: any[]) => boolean) | undefined {
    return this.user.roles.reduce<
      boolean | ((...args: any[]) => boolean) | undefined
    >((found, role) => {
      if (found !== undefined) {
        return found
      }

      return (this.permissions[role as NonAdminUserRole] as any)?.[service]?.[
        method
      ]
    }, undefined)
  }

  /**
   * Checks if the user has permission to call the given service/method (without checking args, so this is a more permissive check than checkPermission)
   */
  public canCallService: CheckServicePermissionFn = (
    service,
    method
  ): boolean => {
    if (this.user.roles.includes('ADMIN')) {
      return true
    }

    const permission = this.lookupPermission(service, method)

    if (typeof permission === 'boolean') {
      return permission
    }

    // function permission: user can potentially call this method (args are not checked here)
    return typeof permission === 'function'
  }

  /**
   * Checks if the user has permission to call the given service/method with the provided args
   */
  public checkPermission: CheckPermissionFn<P> = (
    service,
    method,
    ...args
  ): boolean => {
    if (this.user.roles.includes('ADMIN')) {
      return true
    }

    const permission = this.lookupPermission(service, method)

    if (typeof permission === 'boolean') {
      return permission
    }

    if (typeof permission === 'function') {
      return permission(...(args as any[]))
    }

    return false
  }

  /**
   * Throws an error if the user does not have permission to call the given service/method with the provided args
   */
  public ensurePermission: CheckPermissionFn<P> = (
    service,
    method,
    ...args
  ) => {
    if (!this.checkPermission(service, method, ...args)) {
      throw new PermissionDeniedError(
        `Permission denied for service ${service as string}, method: ${method as string}`
      )
    }

    return true
  }
}

export const createPermission = <P extends Permission>(
  fn: (ctx: PermissionContext) => P
): ((ctx: PermissionContext) => P) => {
  return fn
}
