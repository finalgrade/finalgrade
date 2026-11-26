import { zValidator } from '@hono/zod-validator'
import { NameSchema } from '@repo/utils'
import { Hono } from 'hono'
import z from 'zod'
import type { Library } from '#api/library/services/index.js'
// biome-ignore lint/correctness/noUnusedImports: prevents typescript error
import type * as _HonoContext from '../../../../../node_modules/hono/dist/types/context.js'
import {
  clearSessionJWTCookie,
  clearSessionTokenCookie,
  setSessionJWTCookie,
  setSessionTokenCookie,
} from '../middleware/session-middleware.js'
import type { HonoContext } from '../types.js'
import { getHttpRequestLib } from '../with-http-request.js'

export const createAuthRouter = ({ baseLib }: { baseLib: Library }) => {
  return new Hono<HonoContext>()
    .post(
      '/login',
      zValidator(
        'form',
        z
          .object({
            password: z.string(),
            type: z.literal('password'),
            username: NameSchema,
          })
          .or(
            z.object({
              password: z.string(),
              resetToken: z.string(),
              type: z.literal('passwordResetToken'),
            })
          )
      ),
      async (c) => {
        const requestLib = await getHttpRequestLib(c, baseLib)

        const serverRateLimit = c.get('serverRateLimit')
        await serverRateLimit.checkRateLimitCost(c, 'HIGH')

        const input = c.req.valid('form')

        const session =
          input.type === 'passwordResetToken'
            ? await requestLib.sessionService.createWithPasswordResetToken({
                nextPassword: input.password,
                token: input.resetToken,
              })
            : await requestLib.sessionService.createWithPassword({
                password: input.password,
                username: input.username || '',
              })

        if (!session) {
          return c.json({ ok: false }, 401)
        }

        setSessionTokenCookie(c, session.sessionToken)
        setSessionJWTCookie(c, session.sessionJWT)

        return c.json(session.sessionOutput)
      }
    )
    .post('/logout', async (c) => {
      const serverRateLimit = c.get('serverRateLimit')
      await serverRateLimit.checkRateLimitCost(c, 'MEDIUM')

      const session = c.get('session')

      if (!session) {
        return c.json({ ok: false }, 401)
      }

      const requestLib = await getHttpRequestLib(c, baseLib)

      await requestLib.sessionService.delete(session.id)

      clearSessionTokenCookie(c)
      clearSessionJWTCookie(c)

      return c.json({
        ok: true,
      })
    })
}
