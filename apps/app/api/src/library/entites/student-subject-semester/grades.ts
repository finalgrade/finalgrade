import z from 'zod'
import { ReportGradeTypeSchema } from './final-grade-type.js'

export const StudentSubjectSemesterGradesSchema = z.object({
  reportGrade: z.object({
    type: ReportGradeTypeSchema,
    value: z.string(),
  }),
  researchPaper: z
    .object({
      grade: z.object({ value: z.string() }),
      topic: z.string(),
    })
    .nullable(),
})

export type StudentSubjectSemesterGrades = z.infer<
  typeof StudentSubjectSemesterGradesSchema
>

export const STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS =
  StudentSubjectSemesterGradesSchema.decode({
    reportGrade: {
      type: 'REGULAR',
      value: '',
    },
    researchPaper: null,
  })
