import { timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'
import { getConnInfo } from '@hono/node-server/conninfo'
import type { Context as HonoRequestContext } from 'hono'
import { APP_CONTRACT } from '#api/constants/app-contract.js'
// biome-ignore lint/correctness/noUnusedImports: prevents typescript error
import type * as _HonoContext from '../../../../node_modules/hono/dist/types/context.js'
import type { HonoContext } from './types.js'

export const getTrustedForwardedIp = ({
  forwardedIp,
  providedProxySecret,
  proxyServerSecret,
}: {
  forwardedIp: string | undefined
  providedProxySecret: string | undefined
  proxyServerSecret: string | undefined
}): string | null => {
  const expectedSecret = proxyServerSecret?.trim()

  if (!expectedSecret || !providedProxySecret) {
    return null
  }

  if (!forwardedIp || !isIP(forwardedIp)) {
    return null
  }

  const isTrustedProxy =
    Buffer.byteLength(expectedSecret) ===
      Buffer.byteLength(providedProxySecret) &&
    timingSafeEqual(
      Buffer.from(expectedSecret),
      Buffer.from(providedProxySecret)
    )

  return isTrustedProxy ? forwardedIp : null
}

export const getRequestIpAddress = (
  c: HonoRequestContext<HonoContext, any, any>
): string => {
  const proxyServerSecret = c.get('systemCtx').proxyServerSecret
  const forwardedIp = c.req.header('x-forwarded-for')?.trim()
  const providedProxySecret = c.req.header(APP_CONTRACT.proxySecretHeader)
  const trustedForwardedIp = getTrustedForwardedIp({
    forwardedIp,
    providedProxySecret,
    proxyServerSecret,
  })

  if (trustedForwardedIp) {
    return trustedForwardedIp
  }

  const remoteIp = getConnInfo(c).remote.address?.trim()

  if (!remoteIp) {
    throw new Error('Unable to determine IP address for request')
  }

  return remoteIp
}
