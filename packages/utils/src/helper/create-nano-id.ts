import { customAlphabet } from 'nanoid'
import z from 'zod'

const NANOID_ALPHABET =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
const NANOID_LENGTH = 12

export const createNanoId = <T extends string>() =>
  customAlphabet(NANOID_ALPHABET, NANOID_LENGTH)() as T

export const validateNanoId = (id: string): boolean => {
  if (typeof id !== 'string') {
    return false
  }
  const regex = /^[a-zA-Z0-9_-]+$/
  return regex.test(id)
}

export const NanoIdSchema = z.string().refine(validateNanoId, {
  message: 'Invalid nanoid format',
})
