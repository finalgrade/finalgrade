// bindings/trpc/procedures.ts

import { type ErrorCode, SystemError } from '@repo/utils'
import { TRPCError } from '@trpc/server'
import { t } from './trpc.js'

const errorCodeMap: Record<ErrorCode, TRPCError['code']> = {
  BAD_REQUEST: 'BAD_REQUEST',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  UNAUTHORIZED: 'UNAUTHORIZED',
}

const errorMappingMiddleware = t.middleware(async ({ next }) => {
  const result = await next()

  if (result.ok) {
    return result
  }

  const cause = result.error.cause

  if (cause instanceof SystemError && cause.code) {
    throw new TRPCError({
      cause,
      code: errorCodeMap[cause.code],
      message: cause.message,
    })
  }

  return result
})

export const publicProcedure = t.procedure.use(errorMappingMiddleware)
