import type { Brand } from '@repo/utils'
import z from 'zod'

export type FontId = Brand<string, 'FontId'>

export const FontIdSchema = z.string().transform((value) => value as FontId)
