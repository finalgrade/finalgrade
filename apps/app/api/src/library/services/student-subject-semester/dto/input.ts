import { z } from 'zod'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { StudentSubjectSemesterGradesSchema } from '#api/library/entites/student-subject-semester/grades.js'
import { AchievementLevelSchema } from '#api/library/entites/student-subject-semester/student-subject-semester.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'

export const StudentSubjectSemesterInputSchema = z.object({
  achievementLevel: AchievementLevelSchema.nullable(),
  grades: StudentSubjectSemesterGradesSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
  subjectId: SubjectIdSchema,
})

export type StudentSubjectSemesterInput = z.infer<
  typeof StudentSubjectSemesterInputSchema
>
