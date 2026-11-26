import { z } from 'zod'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { StudentSubjectSemesterGradesSchema } from '#api/library/entites/student-subject-semester/grades.js'
import { AchievementLevelSchema } from '#api/library/entites/student-subject-semester/student-subject-semester.js'
import { StudentSubjectSemesterIdSchema } from '#api/library/entites/student-subject-semester/student-subject-semester-id.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'

export const ListStudentSubjectSemesterArgsSchema = z.object({
  semesterIds: z.array(SemesterIdSchema),
  studentIds: z.array(StudentIdSchema),
  subjectIds: z.array(SubjectIdSchema),
})

export type ListStudentSubjectSemesterArgs = z.infer<
  typeof ListStudentSubjectSemesterArgsSchema
>

export const StudentSubjectSemesterOutputSchema = z.object({
  achievementLevel: AchievementLevelSchema.nullable(),
  grades: StudentSubjectSemesterGradesSchema,
  id: StudentSubjectSemesterIdSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
  subjectId: SubjectIdSchema,
  updatedAt: z.iso.datetime(),
})

export type StudentSubjectSemesterOutput = z.infer<
  typeof StudentSubjectSemesterOutputSchema
>
