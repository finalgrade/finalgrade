import type { Brand } from '@repo/utils'
import z from 'zod'

export type OptionId = Brand<string, 'option'>

export const OptionIdSchema = z.string().transform((id) => id as OptionId)
