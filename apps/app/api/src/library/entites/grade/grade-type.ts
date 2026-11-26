import z from 'zod'

export const GradeTypeSchema = z.enum([
  'REGULAR',
  'NOT_PARTICIPATED',
  'EXEMPTED',
])

export type GradeType = z.infer<typeof GradeTypeSchema>

export const GRADE_TYPE_DISPLAY_NAMES: Record<
  Exclude<GradeType, 'REGULAR'>,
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
