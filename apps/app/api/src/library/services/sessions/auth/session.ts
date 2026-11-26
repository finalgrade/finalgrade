import { generateSecureRandomString, hashWithSha256 } from '@repo/utils/node'
import type {
  SessionId,
  SessionToken,
} from '../../../entites/session/session.js'

export const createSessionToken = ({
  secret,
  sessionId,
}: {
  sessionId: SessionId
  secret: string
}): SessionToken => {
  return `${sessionId}.${secret}` as SessionToken
}

export const parseSessionToken = (
  token: SessionToken
): { id: SessionId; secret: string } | null => {
  const parts = token.split('.')
  if (parts.length !== 2) {
    return null
  }

  const [id, secret] = parts
  return { id: id as SessionId, secret }
}

export interface SessionWithToken {
  id: SessionId
  token: SessionToken
  secretHash: string
  createdAt: Date
}

export const createSession = async (): Promise<SessionWithToken> => {
  const now = new Date()

  const sessionId = generateSecureRandomString() as SessionId
  const secret = generateSecureRandomString() as SessionToken
  const secretHash = hashWithSha256(secret)
  const token = createSessionToken({
    secret,
    sessionId,
  })

  const session: SessionWithToken = {
    createdAt: now,
    id: sessionId,
    secretHash,
    token,
  }

  return session
}
