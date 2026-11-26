import { createHmac, randomBytes } from 'node:crypto'

const key = randomBytes(32)

export const createFingerPrintHash = (context: string): string => {
  return createHmac('sha256', key).update(context).digest('base64url')
}
