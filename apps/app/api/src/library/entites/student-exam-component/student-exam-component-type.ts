import z from 'zod'

export const StudentExamComponentTypeSchema = z.enum(['written', 'oral'])

export type StudentExamComponentType = z.infer<
  typeof StudentExamComponentTypeSchema
>
