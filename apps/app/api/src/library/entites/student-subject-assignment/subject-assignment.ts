import type { Brand } from '@repo/utils'
import z from 'zod'
import type { CurriculumItem } from '../curriculum-item/curriculum-item.js'
import type { Semester } from '../semester/semester.js'
import type { Student } from '../student/student.js'
import type { Subject } from '../subject/subject.js'
import type { TeachingGroup } from '../teaching-groups/teaching-group.js'

export type StudentSubjectAssignmentId = Brand<
  string,
  'StudentSubjectAssignmentId'
>

export const createStudentSubjectAssignmentId = ({
  semesterId,
  curriculumItemId,
  studentId,
}: {
  semesterId: Semester['id']
  studentId: Student['id']
  curriculumItemId: CurriculumItem['id']
}): StudentSubjectAssignmentId => {
  return `${semesterId}/${curriculumItemId}/${studentId}` as StudentSubjectAssignmentId
}

export const StudentSubjectAssignmentIdSchema = z
  .string()
  .transform((val) => val as StudentSubjectAssignmentId)
  .refine(
    (val) => {
      const [semesterId, curriculumItemId, studentId] = val.split('/')
      return !!studentId && !!semesterId && !!curriculumItemId
    },
    {
      message:
        'Invalid StudentSubjectAssignmentId format. Expected format: semesterId/curriculumItemId/studentId',
    }
  )

// stores which teachingGroup a student is assigned to for a specific subject in a specific semester
export interface StudentSubjectAssignment {
  id: StudentSubjectAssignmentId
  studentId: Student['id']
  semesterId: Semester['id']
  curriculumItemId: CurriculumItem['id']
  subjectId: Subject['id']
  teachingGroupId: TeachingGroup['id'] | null
  createdAt: Date
  updatedAt: Date
}
