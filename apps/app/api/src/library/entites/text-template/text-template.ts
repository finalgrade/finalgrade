import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import z from 'zod'
import type { GradeLevel } from '../gradelevel/gradelevel.js'
import type { DocumentText } from './document-text.js'

export const TextTemplateIdSchema = NanoIdSchema.transform(
  (id) => id as TextTemplate['id']
)

export const TextTemplateTypeSchema = z.enum([
  'student',
  'performance',
  'document',
]) // performance = Leistungsbeurteilung

export type TextTemplateType = z.infer<typeof TextTemplateTypeSchema>

export interface TextTemplate {
  id: Brand<string, 'textTemplate'>
  type: TextTemplateType
  displayName: string
  description: string
  gradeLevels: GradeLevel[]
  variants: Array<{
    id: string
    displayName: string
    content: DocumentText
  }>
  multiSelect: boolean // multi select variants
  delimiter: string // delimiter for multi select variants
  createdAt: Date
  updatedAt: Date
}
