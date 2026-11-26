import { NameSchema } from '@repo/utils'
import z from 'zod'

export const ContentTypeImageSchema = z.object({
  height: z.number().nonnegative(),
  type: z.literal('image'),
  width: z.number().nonnegative(),
})

export type ContentTypeImage = z.infer<typeof ContentTypeImageSchema>

export const ContentTypeSvgSchema = z.object({
  type: z.literal('svg'),
})

export type ContentTypeSvg = z.infer<typeof ContentTypeSvgSchema>

export const ContentTypeFontSchema = z.object({
  family: z.string(),
  fullName: NameSchema,
  isVariable: z.boolean(),
  postscriptName: NameSchema,
  style: z.enum(['normal', 'italic']),
  subfamily: z.string(),
  type: z.literal('font'),
  variationAxes: z
    .record(
      z.string(),
      z.object({
        default: z.number(),
        max: z.number(),
        min: z.number(),
      })
    )
    .optional(),
  weight: z.number().min(100).max(900),
})

export type ContentTypeFont = z.infer<typeof ContentTypeFontSchema>

const UnknownContentTypeSchema = z.object({
  type: z.literal('unknown'),
})

export const UploadContentTypeSchema = z
  .discriminatedUnion('type', [
    ContentTypeImageSchema,
    ContentTypeSvgSchema,
    ContentTypeFontSchema,
    UnknownContentTypeSchema,
  ])
  .catch({
    type: 'unknown',
  })

export type UploadContentType = z.infer<typeof UploadContentTypeSchema>
