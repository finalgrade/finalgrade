import z from 'zod'

// we need a stable category name for the calculation config categories,
// to be able to change the calculation of a course
// even if there are assessments using another calculation config already.
export const AssessmentTypeSchema = z.enum([
  'default',
  'klausur',
  'participation',
])

export type AssessmentType = z.infer<typeof AssessmentTypeSchema>

export const ASSESSMENT_TYPE_DISPLAY_NAME_MAP: Record<AssessmentType, string> =
  {
    default: 'Sonstige Noten',
    klausur: 'Klausur',
    participation: 'Mitarbeit',
  }
