import z from 'zod'

export const GradeSuffixSchema = z.enum(['+', '-']).nullable()
export type GradeSuffix = z.infer<typeof GradeSuffixSchema>

export const RegularGradeValueSchema = z.object({
  suffix: GradeSuffixSchema,
  type: z.literal('REGULAR'),
  value: z.string(),
})

export const NotParticipatedGradeValueSchema = z.object({
  type: z.literal('NOT_PARTICIPATED'),
})

export const ExemptedGradeValueSchema = z.object({
  type: z.literal('EXEMPTED'),
})

export const GradeValueSchema = z.discriminatedUnion('type', [
  RegularGradeValueSchema,
  NotParticipatedGradeValueSchema,
  ExemptedGradeValueSchema,
])

export type GradeValue = z.infer<typeof GradeValueSchema>

export type GradeValueType = GradeValue['type']

export const GradeValueTypeSchema = z.enum([
  'REGULAR',
  'NOT_PARTICIPATED',
  'EXEMPTED',
] as const satisfies GradeValueType[])

export const GRADE_TYPE_DISPLAY_NAMES: Record<
  Exclude<GradeValueType, 'REGULAR'>,
  {
    shortDisplayName: string
    displayName: string
  }
> = {
  EXEMPTED: {
    displayName: 'nicht bewertet',
    shortDisplayName: 'n.b.',
  },
  NOT_PARTICIPATED: {
    displayName: 'nicht teilgenommen',
    shortDisplayName: 'n.t.',
  },
}
