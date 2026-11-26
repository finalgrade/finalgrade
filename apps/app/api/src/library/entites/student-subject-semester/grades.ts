import z from 'zod'
import { ReportGradeTypeSchema } from './final-grade-type.js'

export const StudentSubjectSemesterGradesSchema = z.object({
  exam: z.object({
    finalGrade: z.object({
      value: z.string(),
    }),
    oralExam: z.object({
      value: z.string(),
    }),
    writtenExam: z.object({
      value: z.string(),
    }),
    yearlyGrade: z.object({
      value: z.string(),
    }),
  }),
  reportGrade: z.object({
    type: ReportGradeTypeSchema,
    value: z.string(),
  }),
})

export type StudentSubjectSemesterGrades = z.infer<
  typeof StudentSubjectSemesterGradesSchema
>

export const STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS =
  StudentSubjectSemesterGradesSchema.decode({
    exam: {
      finalGrade: {
        value: '',
      },
      oralExam: {
        value: '',
      },
      writtenExam: {
        value: '',
      },
      yearlyGrade: {
        value: '',
      },
    },
    reportGrade: {
      type: 'REGULAR',
      value: '',
    },
  })
