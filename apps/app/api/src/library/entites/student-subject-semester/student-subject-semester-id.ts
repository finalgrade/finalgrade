import type { Brand } from '@repo/utils'
import z from 'zod'
import type { Semester } from '../semester/semester.js'
import type { Student } from '../student/student.js'
import type { Subject } from '../subject/subject.js'

export type StudentSubjectSemesterId = Brand<string, 'StudentSubjectSemesterId'>

export const createStudentSubjectSemesterId = ({
  semesterId,
  subjectId,
  studentId,
}: {
  semesterId: Semester['id']
  subjectId: Subject['id']
  studentId: Student['id']
}): StudentSubjectSemesterId => {
  return `${semesterId}/${subjectId}/${studentId}` as StudentSubjectSemesterId
}

export const StudentSubjectSemesterIdSchema = z
  .string()
  .transform((val) => val as StudentSubjectSemesterId)
  .refine(
    (val) => {
      const [semesterId, subjectId, studentId] = val.split('/')
      return !!semesterId && !!subjectId && !!studentId
    },
    {
      message:
        'Invalid StudentSubjectSemesterId format. Expected format: semesterId/subjectId/studentId',
    }
  )
