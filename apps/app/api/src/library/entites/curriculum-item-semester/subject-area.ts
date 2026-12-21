import z from 'zod'

export const SUBJECT_AREAS = {
  LANGUAGE_ART: 'Sprachlich-literarisch-künstlerisch',
  NONE: 'kein',
  SOCIAL: 'Gesellschaftswissenschaftlich',
  STEM: 'Mathematisch-naturwissenschaftlich-technisch',
} as const

export type SubjectArea = keyof typeof SUBJECT_AREAS

export const SubjectAreaSchema = z.enum(
  Object.keys(SUBJECT_AREAS) as [SubjectArea]
)
