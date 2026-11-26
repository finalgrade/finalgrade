import { randomBytes } from 'node:crypto'
import argon2 from 'argon2'

export const hashPassword = async (password: string): Promise<string> => {
  return argon2.hash(password, {
    hashLength: 32,
    memoryCost: 24 * 1024, // 24 MB
    parallelism: 4,
    salt: randomBytes(16),
    timeCost: 3,
    type: argon2.argon2id,
    version: argon2.argon2id,
  })
}

export const verifyPasswordHash = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return argon2.verify(hash, password)
}
