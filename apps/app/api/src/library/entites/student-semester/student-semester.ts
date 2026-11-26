import type { Brand } from '@repo/utils'
import z from 'zod'
import type { ClassGroup } from '../class-group/class-group.js'
import type { Semester } from '../semester/semester.js'
import type { Student } from '../student/student.js'
import type { StudentSemesterConfig } from './student-semester-config.js'

export type StudentSemesterId = Brand<string, 'StudentSemesterId'>

export const StudentSemesterIdSchema = z
  .string()
  .transform((val) => val as StudentSemesterId)
  .refine(
    (val) => {
      const [semesterId, studentId] = val.split('/')
      return !!studentId && !!semesterId
    },
    {
      message:
        'Invalid StudentSemesterId format. Expected format: semesterId/studentId',
    }
  )

export const createStudentSemesterId = ({
  semesterId,
  studentId,
}: {
  semesterId: Semester['id']
  studentId: Student['id']
}): StudentSemesterId => {
  return `${semesterId}/${studentId}` as StudentSemesterId
}

export interface StudentSemester {
  id: StudentSemesterId
  studentId: Student['id']
  semesterId: Semester['id']
  classGroupId: ClassGroup['id'] | null
  config: StudentSemesterConfig
  createdAt: Date
  updatedAt: Date
}
