import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { StudentSemesterOutput } from '@repo/api/library/services/student-semester/dto/output.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { classGroupTeacherCollection } from '@/api/db/classgroup-teacher.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { teacherCollection } from '@/api/db/teacher.js'
import { useActiveSchoolYear } from '@/api/queries.js'

export const useClassGroupStudents = (
  classGroupId: ClassGroup['id']
): StudentSemesterOutput[] => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data = [] } = useLiveQuery({ query: (q) => {
      if (!classGroupId) {
        return null
      }

      return q
        .from({ studentSemester: studentSemesterCollection })
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.classGroupId, classGroupId),
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
    } })

  return data
}

export const useClassGroupTeachers = (classGroupId: ClassGroup['id']) => {
  const activeSchoolYear = useActiveSchoolYear()

  return useLiveQuery({ query: (q) => {
      if (!classGroupId) {
        return null
      }

      return q
        .from({ classGroupTeacher: classGroupTeacherCollection })
        .innerJoin(
          {
            teacher: teacherCollection,
          },
          ({ classGroupTeacher, teacher }) =>
            eq(classGroupTeacher.teacherId, teacher.id)
        )
        .where(({ classGroupTeacher }) =>
          and(
            eq(classGroupTeacher.classGroupId, classGroupId),
            eq(classGroupTeacher.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .select(({ teacher }) => ({
          academicTitle: teacher.academicTitle,
          firstName: teacher.firstName,
          lastName: teacher.lastName,
          teacherId: teacher.id,
        }))
    } })
}
