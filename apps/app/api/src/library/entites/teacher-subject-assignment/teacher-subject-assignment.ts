import type { Brand } from '@repo/utils'
import z from 'zod'
import type { ClassGroup } from '../class-group/class-group.js'
import type { Semester } from '../semester/semester.js'
import type { Subject } from '../subject/subject.js'
import type { Teacher } from '../teacher/teacher.js'
import type { TeachingGroup } from '../teaching-groups/teaching-group.js'

export type TeacherSubjectAssignmentId = Brand<
  string,
  'TeacherSubjectAssignmentId'
>

export const TeacherSubjectAssignmentIdSchema = z
  .string()
  .transform((val) => val as TeacherSubjectAssignmentId)
  .refine(
    (val) => {
      const [semesterId, subjectId, teacherId, groupId] = val.split('/')
      if (!subjectId || !semesterId || !teacherId || !groupId) {
        return false
      }

      return true
    },
    {
      error:
        'Invalid TeacherSubjectAssignmentId format. Expected format: semesterId/subjectId/teacherId/groupId',
    }
  )

export const createTeacherSubjectAssignmentId = ({
  semesterId,
  subjectId,
  teacherId,
  type,
  groupId,
}: {
  semesterId: Semester['id']
  subjectId: Subject['id']
  teacherId: Teacher['id']
  type: 'classGroup' | 'teachingGroup'
  groupId: ClassGroup['id'] | TeachingGroup['id']
}): TeacherSubjectAssignmentId => {
  return `${semesterId}/${subjectId}/${teacherId}/${type === 'classGroup' ? 'c' : 't'}/${groupId}` as TeacherSubjectAssignmentId
}

export interface TeacherSubjectAssignment {
  id: TeacherSubjectAssignmentId
  subjectId: Subject['id']
  semesterId: Semester['id']
  teacherId: Teacher['id']
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
  createdAt: Date
  updatedAt: Date
}
