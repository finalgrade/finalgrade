import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import type { SemesterOutput } from '@repo/api/library/services/semesters/dto/output.js'
import { and, eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { unique } from 'remeda'
import { classGroupCollection } from '@/api/db/class-group.js'
import { studentCollection } from '@/api/db/student.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { studentSubjectSemesterCollection } from '@/api/db/student-subject-semester.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { teachingGroupCollection } from '@/api/db/teaching-group.js'

interface CourseConfigEntityQueriesParams {
  subjectId: Subject['id']
  teachingGroupId: TeachingGroup['id'] | null
}

export const useCourseConfigEntityQueries = ({
  subjectId,
  teachingGroupId,
}: CourseConfigEntityQueriesParams) => {
  const { data: teachingGroup } = useLiveQuery({
    query: (q) => {
      if (!teachingGroupId) {
        return null
      }

      return q
        .from({ tg: teachingGroupCollection })
        .where(({ tg }) => eq(tg.id, teachingGroupId))
        .findOne()
    },
  })

  const { data: subject } = useLiveQuery({
    query: (q) => {
      if (!subjectId) {
        return null
      }

      return q
        .from({ s: subjectCollection })
        .where(({ s }) => eq(s.id, subjectId))
        .findOne()
    },
  })

  return { subject, teachingGroup }
}

interface StudentsAchievementLevelQueriesParams {
  classGroupId: ClassGroup['id'] | null
  subjectId: Subject['id']
  studentIdsOfTeachingGroup: Student['id'][]
  schoolYearId: SchoolYearId
  semesters: SemesterOutput[]
}

export const useStudentsAchievementLevelQueries = ({
  classGroupId,
  subjectId,
  studentIdsOfTeachingGroup,
  schoolYearId,
  semesters,
}: StudentsAchievementLevelQueriesParams) => {
  const { data: studentsOfGroup = [] } = useLiveQuery({
    query: (q) => {
      if (!schoolYearId) {
        return undefined
      }

      let query = q
        .from({ semester: studentSemesterCollection })
        .innerJoin({ student: studentCollection }, ({ semester, student }) =>
          eq(semester.studentId, student.id)
        )
        .innerJoin(
          { classGroup: classGroupCollection },
          ({ semester, classGroup }) => eq(semester.classGroupId, classGroup.id)
        )
        .where(({ semester }) => eq(semester.schoolYearId, schoolYearId))

      if (classGroupId) {
        query = query.where(({ semester }) =>
          eq(semester.classGroupId, classGroupId)
        )
      } else if (studentIdsOfTeachingGroup.length > 0) {
        query = query.where(({ semester }) =>
          inArray(semester.studentId, studentIdsOfTeachingGroup)
        )
      }

      return query.orderBy(({ student }) => student.lastName, 'asc')
    },
  })

  const studentIdsOfGroup = useMemo(
    () => unique(studentsOfGroup.map((s) => s.student.id)),
    [studentsOfGroup]
  )

  const { data: studentSubjectSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!schoolYearId) {
        return undefined
      }

      return q.from({ s: studentSubjectSemesterCollection }).where(({ s }) =>
        and(
          inArray(
            s.semesterId,
            semesters.map((semester) => semester.id)
          ),
          eq(s.subjectId, subjectId),
          inArray(s.studentId, studentIdsOfGroup)
        )
      )
    },
  })

  return { studentSubjectSemesters, studentsOfGroup }
}

export type StudentsOfGroup = ReturnType<
  typeof useStudentsAchievementLevelQueries
>['studentsOfGroup']
