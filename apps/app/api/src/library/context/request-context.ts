import { AsyncLocalStorage } from 'node:async_hooks'
import type { Session } from '../entites/session/session.js'
import type { Teacher } from '../entites/teacher/teacher.js'
import type { User } from '../entites/user/user.js'

interface RequestBase {
  service: {
    name: string
    method: string
  } | null
}

export interface HTTPRequestContext extends RequestBase {
  entrypoint: 'http'
  session: {
    id: Session['id']
    user: {
      id: User['id']
      roles: User['roles']
      teacherId: Teacher['id'] | null
    }
  } | null
  ipAddress: string
  userAgent: string
}

export interface CliRequestContext extends RequestBase {
  entrypoint: 'cli'
}

export type RequestContext = HTTPRequestContext | CliRequestContext

const als = new AsyncLocalStorage<RequestContext>()

export function withRequestContext<T>(
  ctx: RequestContext,
  fn: () => Promise<T>
) {
  return als.run(ctx, fn)
}

export const getRequestContext = (): RequestContext => {
  const store = als.getStore()

  if (!store) {
    throw new Error(
      'Request context is not available. Make sure to call this function within a request context.'
    )
  }

  return store
}

export const updateRequestContext = (update: Partial<RequestBase>): void => {
  const requestContext = als.getStore()
  if (requestContext) {
    const newRequestContext = { ...requestContext, ...update }
    als.enterWith(newRequestContext)
  }
}
