import type { Context as HonoRequestContext } from 'hono'
import { withAccessControl } from '#api/library/auth/with-access-control.js'
import {
  getRequestContext,
  withRequestContext,
} from '#api/library/context/request-context.js'
import type { Library } from '#api/library/services/index.js'
// biome-ignore lint/correctness/noUnusedImports: prevents typescript error
import type * as _HonoContext from '../../../../node_modules/hono/dist/types/context.js'
import { getRequestIpAddress } from './get-request-ip.js'
import type { HonoContext } from './types.js'

const withHttpRequestContext = <T>(
  c: HonoRequestContext<HonoContext, any, any>,
  fn: () => Promise<T>
): Promise<T> => {
  const session = c.get('session') || null
  const ip = getRequestIpAddress(c)
  const userAgent = c.req.header('User-Agent')?.trim()

  return withRequestContext(
    {
      entrypoint: 'http',
      ipAddress: ip,
      service: null,
      session,
      userAgent: userAgent || '',
    },
    fn
  )
}

export const getHttpRequestLib = (
  c: HonoRequestContext<HonoContext, any, any>,
  baseLib: Library
): Promise<Library> => {
  return withHttpRequestContext(c, async () => {
    const requestCtx = getRequestContext()

    return withAccessControl(baseLib, requestCtx)
  })
}
