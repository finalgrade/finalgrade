import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import { and, eq, isNull, useLiveQuery } from '@tanstack/react-db'
import { last } from 'remeda'
import { classGroupCollection } from '@/api/db/class-group.js'
import { semesterCollection } from '@/api/db/semester.js'
import { useSettings } from '@/api/db/settings.js'
import { studentCollection } from '@/api/db/student.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import {
  useActiveSchoolYear,
  useCurrentSemester,
  useGuessCurrentSchoolYear,
} from '@/api/queries.js'

export const useNotPromotedStudents = () => {
  const activeSchoolYear = useActiveSchoolYear()

  const semesterId = last(activeSchoolYear.semesters)?.id

  const settings = useSettings()

  const maxGradeLevel = settings?.maxGradeLevel || 100

  return useLiveQuery({
    query: (q) => {
      if (!semesterId) {
        return undefined
      }

      return q
        .from({ studentSemester: studentSemesterCollection })
        .innerJoin(
          { student: studentCollection },
          ({ student, studentSemester }) =>
            eq(studentSemester.studentId, student.id)
        )
        .innerJoin(
          { classGroup: classGroupCollection },
          ({ classGroup, studentSemester }) =>
            eq(studentSemester.classGroupId, classGroup.id)
        )
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.semesterId, semesterId),
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
            eq(studentSemester.config.isPromoted, false),
            isNull(studentSemester.config.isLeaving)
          )
        )
        .orderBy(({ student }) => student.lastName, 'asc')
        .orderBy(({ classGroup }) => classGroup.gradeLevel, 'asc')
    },
  })
}

export const useNextSchoolYearCheck = (): {
  nextSchoolYearId: SchoolYearId
  existing: boolean
} => {
  const guessedCurrentSchoolYearId = useGuessCurrentSchoolYear()

  const currentSemester = useCurrentSemester()

  const nextSchoolYearId = currentSemester
    ? ((currentSemester.schoolYearId + 1) as SchoolYearId)
    : null

  const { data: nextSchoolYearSemester } = useLiveQuery({
    query: (q) =>
      q
        .from({ semester: semesterCollection })
        .where(({ semester }) => eq(semester.schoolYearId, nextSchoolYearId))
        .select(({ semester }) => ({
          id: semester.id,
        }))
        .findOne(),
  })

  return {
    existing: !!nextSchoolYearSemester,
    nextSchoolYearId: nextSchoolYearId || guessedCurrentSchoolYearId,
  }
}
