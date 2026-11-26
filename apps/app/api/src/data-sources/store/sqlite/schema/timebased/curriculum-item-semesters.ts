import { VersionedSchema } from '@repo/utils'
import z from 'zod'
import { DocumentTextSchema } from '#api/library/entites/text-template/document-text.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const CurriculumItemSemesterDataSchema = new VersionedSchema(
  'v1',
  z.object({
    active: z.boolean(),
    category: z.enum(['major', 'minor']),
    groupingMode: z.enum(['class', 'group']),
    isMandatory: z.boolean(),
    reportComment: DocumentTextSchema,
  })
)

export type CurriculumItemSemesterData = z.infer<
  typeof CurriculumItemSemesterDataSchema.currentSchema
>

export type SqliteCurriculumItemSemester = SqliteDB['curriculum_item_semesters']
