import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createCourseConfigId } from '@repo/api/library/entites/course-config/group-config-id.js'
import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import {
  createSchoolYearDisplayName,
  guessSchoolYearByDate,
} from '@repo/api/library/services/school-year/helper.js'
import type { SemesterOutput } from '@repo/api/library/services/semesters/dto/output.js'
import { getCurrentSemester } from '@repo/api/library/services/semesters/helper.js'
import { getByIndex } from '@repo/utils'
import {
  and,
  eq,
  groupKeys,
  isNull,
  not,
  pooledLiveQueries,
  useLiveQuery,
} from '@tanstack/react-db'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { first } from 'remeda'
import { calculationSettingsCollection } from './db/calculation-settings.js'
import { classGroupCollection } from './db/class-group.js'
import { classGroupTeacherCollection } from './db/classgroup-teacher.js'
import { courseConfigCollection } from './db/course-config.js'
import { curriculumItemCollection } from './db/curriculum-item.js'
import { semesterCollection } from './db/semester.js'
import { useSessionPreferences } from './db/session-preferences.js'
import { snapshotCollection } from './db/snapshot.js'
import { studentSemesterCollection } from './db/student-semester.js'
import { subjectCollection } from './db/subjects.js'
import { teacherCollection } from './db/teacher.js'
import { teachingGroupCollection } from './db/teaching-group.js'
import { textTemplateCollection } from './db/text-template.js'
import { queryKeys } from './query-keys.js'
import { useSession } from './session.js'

export const useCalculationSettingList = () => {
  return useLiveQuery((q) => q.from({ cs: calculationSettingsCollection }))
}

export const useSchoolYears = () => {
  const { data: semesters = [] } = useLiveQuery((q) =>
    q.from({ semester: semesterCollection })
  )

  return useMemo(() => {
    const semestersGroupedBySchoolYear = semesters.reduce(
      (acc, semester) => {
        const schoolYearId = semester.schoolYearId
        if (!acc[schoolYearId]) {
          acc[schoolYearId] = []
        }
        acc[schoolYearId].push(semester)
        return acc
      },
      {} as Record<SchoolYearId, SemesterOutput[]>
    )

    const data = Object.entries(semestersGroupedBySchoolYear).map(
      ([, sems]) => ({
        displayName: createSchoolYearDisplayName(
          sems[0].schoolYearId,
          sems.map((s) => ({
            endsAt: s.endsAt,
            startsAt: s.startsAt,
          }))
        ),
        id: sems[0].schoolYearId,
        semesters: sems,
      })
    )

    return data.sort((a, b) => b.id - a.id)
  }, [semesters])
}

export const useCurrentSemester = (): {
  id: SemesterOutput['id']
  schoolYearId: SemesterOutput['schoolYearId']
  startsAt: string
  endsAt: string
  dateOfReportIssue: string | null
} | null => {
  const { data: semesters = [] } = useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => q.from({ semester: semesterCollection }),
  })

  const [now] = useState(() => new Date())

  return useMemo(() => {
    return getCurrentSemester(
      semesters.map((s) => ({
        dateOfReportIssue: s.dateOfReportIssue,
        endsAt: s.endsAt,
        id: s.id,
        schoolYearId: s.schoolYearId,
        startsAt: s.startsAt,
      })),
      now
    )
  }, [semesters, now])
}

export const useGuessCurrentSchoolYear = (): SchoolYearId => {
  const [now] = useState(() => new Date())

  return useMemo(() => guessSchoolYearByDate(now).id, [now])
}

export const useActiveSchoolYear = (): {
  schoolYearId: SchoolYearId
  schoolYearDisplayName: string
  semesterId: Semester['id']
  semesters: SemesterOutput[]
  isLoading: boolean
} => {
  const { data: allSemesters = [], isLoading: isAllSemestersLoading } =
    useLiveQuery({
      pool: pooledLiveQueries,
      query: (q) =>
        q
          .from({ semester: semesterCollection })
          .orderBy(({ semester }) => semester.startsAt, 'asc'),
    })

  const [now] = useState(() => new Date())

  const currentSemester = useCurrentSemester()

  const prefs = useSessionPreferences()

  const fallBackSchoolYearId = useGuessCurrentSchoolYear()

  const prefsActiveSchoolYearId = useMemo(() => {
    if (!prefs?.activeSchoolYearId) {
      return null
    }

    const activeSchoolYearSemesters = allSemesters.filter(
      (s) => s.schoolYearId === prefs.activeSchoolYearId
    )

    if (activeSchoolYearSemesters.length === 0) {
      return null
    }

    return prefs.activeSchoolYearId
  }, [prefs?.activeSchoolYearId, allSemesters])

  const activeSchoolYearId = (prefsActiveSchoolYearId ??
    currentSemester?.schoolYearId ??
    fallBackSchoolYearId) as SchoolYearId

  const activeSemesters = useMemo(() => {
    return allSemesters.filter((s) => s.schoolYearId === activeSchoolYearId)
  }, [allSemesters, activeSchoolYearId])

  const schoolYearDisplayName = useMemo(() => {
    if (!activeSemesters) {
      return ''
    }

    return createSchoolYearDisplayName(
      activeSchoolYearId,
      activeSemesters.map((s) => ({
        endsAt: s.endsAt,
        startsAt: s.startsAt,
      }))
    )
  }, [activeSemesters, activeSchoolYearId])

  const currentActiveSemester = useMemo(() => {
    return getCurrentSemester(
      activeSemesters.map((s) => ({
        endsAt: s.endsAt,
        id: s.id,
        schoolYearId: s.schoolYearId,
        startsAt: s.startsAt,
      })),
      now
    )
  }, [activeSemesters, now])

  return {
    isLoading: isAllSemestersLoading,
    schoolYearDisplayName,
    schoolYearId: activeSchoolYearId,
    semesterId:
      currentActiveSemester?.id ||
      getByIndex(activeSemesters, 0)?.id ||
      ('' as Semester['id']),
    semesters: activeSemesters,
  }
}

export const useSemesters = (schoolYearId: SchoolYearId) => {
  return useLiveQuery({
    query: (q) =>
      q
        .from({ semester: semesterCollection })
        .where(({ semester }) => eq(semester.schoolYearId, schoolYearId))
        .orderBy(({ semester }) => semester.startsAt, 'asc'),
  })
}

export const useSemester = (semesterId: Semester['id']) => {
  return useLiveQuery({
    query: (q) => {
      if (!semesterId) {
        return undefined
      }

      return q
        .from({ semester: semesterCollection })
        .where(({ semester }) => eq(semester.id, semesterId))
        .findOne()
    },
  })
}

export const useClassGroups = (schoolYearId: SchoolYearId) => {
  return useLiveQuery({
    query: (q) => {
      if (!schoolYearId) {
        return null
      }

      return q
        .from({ classGroup: classGroupCollection })
        .where(({ classGroup }) => eq(classGroup.schoolYearId, schoolYearId))
        .orderBy(({ classGroup }) => classGroup.gradeLevel, 'asc')
        .orderBy(({ classGroup }) => classGroup.index, 'asc')
    },
  })
}

export const useTeachingGroups = (schoolYearId: SchoolYearId) => {
  return useLiveQuery({
    query: (q) => {
      if (!schoolYearId) {
        return null
      }

      return q
        .from({ teachingGroup: teachingGroupCollection })
        .innerJoin(
          {
            subject: subjectCollection,
          },
          ({ teachingGroup, subject }) =>
            eq(teachingGroup.subjectId, subject.id)
        )
        .where(({ teachingGroup }) =>
          eq(teachingGroup.schoolYearId, schoolYearId)
        )
        .orderBy(({ teachingGroup }) => teachingGroup.index, 'asc')
    },
  })
}

export const useClassGroup = (
  classGroupId: ClassGroup['id'] | null | undefined,
  schoolYearId: SchoolYearId
) => {
  return useLiveQuery({
    query: (q) => {
      if (!classGroupId || !schoolYearId) {
        return undefined
      }

      return q
        .from({ classGroup: classGroupCollection })
        .where(({ classGroup }) =>
          and(
            eq(classGroup?.id, classGroupId),
            eq(classGroup?.schoolYearId, schoolYearId)
          )
        )
        .orderBy(({ classGroup }) => classGroup.gradeLevel, 'asc')
        .orderBy(({ classGroup }) => classGroup.index, 'asc')
        .findOne()
    },
  })
}
export const useTeachingGroup = (
  teachingGroupId: TeachingGroup['id'] | null | undefined,
  schoolYearId: SchoolYearId
) => {
  return useLiveQuery({
    query: (q) => {
      if (!teachingGroupId || !schoolYearId) {
        return undefined
      }

      return q
        .from({ teachingGroup: teachingGroupCollection })
        .where(({ teachingGroup }) =>
          and(
            eq(teachingGroup?.id, teachingGroupId),
            eq(teachingGroup?.schoolYearId, schoolYearId)
          )
        )
        .orderBy(({ teachingGroup }) => teachingGroup.index, 'asc')
        .findOne()
    },
  })
}

export const useLicense = () => {
  const { data: session } = useSession()

  return useQuery({
    ...queryKeys.system.license,
    enabled: !!session,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  })
}

export const useTeachers = () => {
  return useLiveQuery((q) =>
    q
      .from({ teacher: teacherCollection })
      .orderBy(({ teacher }) => teacher.lastName, 'asc')
  )
}

export const useTeacher = (teacherId: Teacher['id']) => {
  return useLiveQuery({
    query: (q) => {
      return q
        .from({ teacher: teacherCollection })
        .where(({ teacher }) => eq(teacher.id, teacherId))
        .findOne()
    },
  })
}

export const useSubjects = () => {
  return useLiveQuery((q) =>
    q
      .from({ subject: subjectCollection })
      .innerJoin(
        { curriculumItem: curriculumItemCollection },
        ({ subject, curriculumItem }) =>
          eq(subject.curriculumItemId, curriculumItem.id)
      )
      .orderBy(({ subject }) => subject.displayName, 'asc')
  )
}

export const useCurriculumItem = (curriculumItemId: CurriculumItem['id']) => {
  return useLiveQuery({
    query: (q) => {
      return q
        .from({ curriculumItem: curriculumItemCollection })
        .where(({ curriculumItem }) => eq(curriculumItem.id, curriculumItemId))
        .findOne()
    },
  })
}

export const useClassGroupIdsOfSessionTeacher = (): ClassGroup['id'][] => {
  const { data: session } = useSession()
  const schoolYearId = useActiveSchoolYear().schoolYearId

  const sessionTeacherId = session?.user.teacherId

  const { data: classGroupsOfClassGroupTeachers = [] } = useLiveQuery({
    query: (q) => {
      if (!schoolYearId || !sessionTeacherId) {
        return null
      }

      return q
        .from({ classGroup: classGroupTeacherCollection })
        .where(({ classGroup }) =>
          and(
            eq(classGroup.schoolYearId, schoolYearId),
            eq(classGroup.teacherId, sessionTeacherId)
          )
        )
        .groupBy(groupKeys(({ classGroup }) => classGroup.classGroupId))
        .select(({ classGroup }) => ({
          classGroupId: classGroup.classGroupId,
        }))
    },
  })

  return classGroupsOfClassGroupTeachers.map((c) => c.classGroupId)
}

export const useIsAdmin = (): boolean => {
  const { data: session } = useSession()

  return session?.user.roles.includes('ADMIN') || false
}

export const useItemRecoveryList = (schoolYearId: SchoolYearId) => {
  return useQuery({
    ...queryKeys.itemRecovery.list(schoolYearId),
    enabled: !!schoolYearId,
  })
}

export const useTextTemplates = () => {
  return useLiveQuery((q) =>
    q
      .from({ template: textTemplateCollection })
      .orderBy(({ template }) => template.displayName, 'asc')
  )
}

export const useCourseConfig = ({
  groupId,
  subjectId,
  type,
  schoolYearId,
}: {
  subjectId: Subject['id']
  type: 'teachingGroup' | 'classGroup'
  groupId: TeachingGroup['id'] | ClassGroup['id']
  schoolYearId: SchoolYearId
}) => {
  return useLiveQuery({
    query: (q) => {
      if (!groupId || !subjectId || !schoolYearId) {
        return undefined
      }

      const id = createCourseConfigId({
        groupId,
        schoolYearId,
        subjectId,
        type,
      })

      return q
        .from({ g: courseConfigCollection })
        .where(({ g }) => and(eq(g.id, id), eq(g.schoolYearId, schoolYearId)))
        .findOne()
    },
  })
}

export const useSnapshots = () => {
  return useLiveQuery((q) =>
    q
      .from({ snapshot: snapshotCollection })
      .orderBy(({ snapshot }) => snapshot.createdAt, 'desc')
  )
}

export const useHiddenStudents = ({
  semesterId,
}: {
  semesterId: Semester['id']
}) => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: hiddenStudentIds = [] } = useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      const firstSemesterId = first(activeSchoolYear.semesters)?.id

      if (!firstSemesterId || semesterId === firstSemesterId) {
        return undefined
      }

      return q
        .from({ studentSemester: studentSemesterCollection })
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.semesterId, firstSemesterId),
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
            not(isNull(studentSemester.config.isLeaving))
          )
        )
        .select(({ studentSemester }) => ({
          id: studentSemester.studentId,
        }))
    },
  })

  return useMemo(() => hiddenStudentIds.map((s) => s.id), [hiddenStudentIds])
}
