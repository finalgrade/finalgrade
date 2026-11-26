import type { Context as HonoRequestContext } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import type { CookieOptions } from 'hono/utils/cookie'
import type { SessionToken } from '#api/library/entites/session/session.js'
import type { Library } from '#api/library/services/index.js'
import { SESSION_MAX_AGE_SECONDS } from '#api/library/services/sessions/const.js'
import type { HonoContext } from './../types.js'
import { getHttpRequestLib } from '../with-http-request.js'

const SESSION_COOKIE_NAME = 'finalgrade.session'
const SESSION_JWT_COOKIE_NAME = 'finalgrade.session-jwt'

const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  maxAge: SESSION_MAX_AGE_SECONDS,
  path: '/',
  sameSite: 'lax',
  secure: true,
}

export const setSessionTokenCookie = (
  c: HonoRequestContext,
  sessionToken: SessionToken
) => {
  setCookie(c, SESSION_COOKIE_NAME, sessionToken, COOKIE_OPTIONS)
}

export const clearSessionTokenCookie = (c: HonoRequestContext) => {
  setCookie(c, SESSION_COOKIE_NAME, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  })
}

export const setSessionJWTCookie = (
  c: HonoRequestContext,
  sessionJWT: string
) => {
  setCookie(c, SESSION_JWT_COOKIE_NAME, sessionJWT, COOKIE_OPTIONS)
}

export const clearSessionJWTCookie = (c: HonoRequestContext) => {
  setCookie(c, SESSION_JWT_COOKIE_NAME, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  })
}

export const createSessionMiddleware = (_lib: Library) =>
  createMiddleware<HonoContext>(async (c, next) => {
    const requestLib = await getHttpRequestLib(c, _lib)

    const sessionJWT = getCookie(c, SESSION_JWT_COOKIE_NAME) || ''
    const sessionToken = (getCookie(c, SESSION_COOKIE_NAME) ||
      '') as SessionToken

    const validJWTSession =
      await requestLib.sessionService.validateSessionJWT(sessionJWT)

    if (validJWTSession) {
      c.set('session', {
        id: validJWTSession.id,
        user: {
          id: validJWTSession.user.id,
          roles: validJWTSession.user.role,
          teacherId: validJWTSession.user.teacherId,
        },
      })

      await next()
      return
    }

    const validSession =
      await requestLib.sessionService.validateSessionToken(sessionToken)

    if (validSession.success) {
      c.set('session', {
        id: validSession.session.id,
        user: {
          id: validSession.session.user.id,
          roles: validSession.session.user.role,
          teacherId: validSession.session.user.teacherId,
        },
      })

      const nextJWTsession = validSession.sessionJWT

      setSessionJWTCookie(c, nextJWTsession)
    } else {
      c.set('session', null)
    }

    await next()
  })
