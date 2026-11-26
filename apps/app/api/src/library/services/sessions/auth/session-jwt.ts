import { jwtVerify, SignJWT } from 'jose'
import type { JWTSessionPayload } from '#api/library/entites/session/session.js'

export const createSessionJWT = async ({
  payload,
  secret,
  expiresInSeconds,
}: {
  payload: JWTSessionPayload
  secret: string
  expiresInSeconds: number
}): Promise<string> => {
  const nowInSeconds = Math.floor(Date.now() / 1000)

  const jwt = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(nowInSeconds)
    .setExpirationTime(nowInSeconds + expiresInSeconds)
    .sign(new TextEncoder().encode(secret))

  return jwt
}

export const validateSessionJWT = async (
  sessionJWT: string,
  secret: string
): Promise<JWTSessionPayload | null> => {
  try {
    const { payload } = await jwtVerify<JWTSessionPayload>(
      sessionJWT,
      new TextEncoder().encode(secret)
    )

    return payload
  } catch {
    return null
  }
}
