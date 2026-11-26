import type { Brand } from '@repo/utils'
import z from 'zod'
import type { ClassGroup } from '../class-group/class-group.js'
import type { Semester } from '../semester/semester.js'
import type { Teacher } from '../teacher/teacher.js'

export type ClassGroupTeacherId = Brand<string, 'TeacherClassGroupAssignmentId'>

export const ClassGroupTeacherIdSchema = z
  .string()
  .transform((val) => val as ClassGroupTeacherId)
  .refine(
    (val) => {
      const [semesterId, teacherId, classGroupId] = val.split('/')
      return !!teacherId && !!semesterId && !!classGroupId
    },
    {
      message:
        'Invalid ClassGroupTeacherId format. Expected format: semesterId/teacherId/classGroupId',
    }
  )

export const createClassGroupTeacherId = ({
  semesterId,
  teacherId,
  classGroupId,
}: {
  semesterId: Semester['id']
  teacherId: Teacher['id']
  classGroupId: ClassGroup['id']
}): ClassGroupTeacherId => {
  return `${semesterId}/${teacherId}/${classGroupId}` as ClassGroupTeacherId
}

export interface ClassGroupTeacher {
  id: ClassGroupTeacherId
  teacherId: Teacher['id']
  semesterId: Semester['id']
  classGroupId: ClassGroup['id']
  createdAt: Date
  updatedAt: Date
}
