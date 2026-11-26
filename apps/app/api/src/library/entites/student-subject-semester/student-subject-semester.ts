import z from 'zod'
import type { Semester } from '../semester/semester.js'
import type { Student } from '../student/student.js'
import type { Subject } from '../subject/subject.js'
import type { StudentSubjectSemesterGrades } from './grades.js'
import type { StudentSubjectSemesterId } from './student-subject-semester-id.js'

// for hamburg (G-/E-Grades), or MV "Anspruchsebene Berufsreife/Mittlere Reife"
export const AchievementLevelSchema = z.enum(['basic', 'extended'])

export type AchievementLevel = z.infer<typeof AchievementLevelSchema>

export interface StudentSubjectSemester {
  id: StudentSubjectSemesterId
  studentId: Student['id']
  subjectId: Subject['id']
  semesterId: Semester['id']
  achievementLevel: AchievementLevel | null
  grades: StudentSubjectSemesterGrades
  createdAt: Date
  updatedAt: Date
}
