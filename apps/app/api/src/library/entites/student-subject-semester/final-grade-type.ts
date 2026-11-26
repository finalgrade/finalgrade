import z from 'zod'

export const ReportGradeTypeSchema = z.enum(['REGULAR', 'NOT_ASSESSABLE'])

export type ReportGradeType = z.infer<typeof ReportGradeTypeSchema>

export const REPORT_GRADE_TYPE_DISPLAY_NAMES: Record<
  Exclude<ReportGradeType, 'REGULAR'>,
  {
    shortDisplayName: string
    displayName: string
  }
> = {
  NOT_ASSESSABLE: {
    displayName: 'nicht beurteilbar',
    shortDisplayName: 'n.b.',
  },
}
