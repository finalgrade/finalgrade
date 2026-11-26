import z from 'zod'
import { FontIdSchema } from './font-id.js'

export const FontVariantSchema = z.object({
  format: z.enum(['woff2', 'woff', 'ttf', 'otf']),
  src: z.string(),
  style: z.enum(['normal', 'italic']),
  weight: z.string(),
})

export type FontVariant = z.infer<typeof FontVariantSchema>

export const FontSchema = z.object({
  category: z.enum(['sans-serif', 'serif', 'monospace']),
  fallbacks: z.array(z.string()),
  family: z.string(),
  id: FontIdSchema,
  source: z.enum(['system', 'upload']),
  variants: z.array(FontVariantSchema),
})

export type Font = z.infer<typeof FontSchema>
