import type { z } from 'zod'
import { FontSchema } from '#api/library/entites/font/font.js'

export const FontOutputSchema = FontSchema

export type FontOutput = z.infer<typeof FontOutputSchema>
