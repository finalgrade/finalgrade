import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createCurriculumItemSemesterId } from '@repo/api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import type { SubjectSemesterOutput } from '@repo/api/library/services/subject-semester/dto/output.js'
import { createTeachingGroupSuffix } from '@repo/api/library/services/teaching-groups/helper.js'
import type { Brand } from '@repo/utils'
import { and, eq, useLiveSuspenseQuery } from '@tanstack/react-db'
import { useMemo } from 'react'
import { classGroupCollection } from '@/api/db/class-group.js'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { curriculumItemSemesterCollection } from '@/api/db/curriculum-item-semesters.js'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { teacherCollection } from '@/api/db/teacher.js'
import { teacherSubjectAssignmentCollection } from '@/api/db/teacher-subject-assignment.js'
import { teachingGroupCollection } from '@/api/db/teaching-group.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { useSession } from '@/api/session.js'

const compare = {
  number: (a: number, b: number) => a - b,
  string: (a?: string, b?: string) => (a ?? '').localeCompare(b ?? ''),
}
export interface CourseListItem {
  id: Brand<string, 'CourseListItemId'>
  displayName: string
  classGroup: {
    id: ClassGroup['id']
    gradeLevel: GradeLevel
    gradeLevelString: string
  } | null
  teachingGroup: {
    id: TeachingGroup['id']
  } | null
  teachingGroupDisplayName: string
  classGroupDisplayName: string
  gradeLevels: number[]
  singleGradeLevel: string | number
  subject: {
    id: Subject['id']
    displayName: string
  }
  schoolYearId: SchoolYearId
  semesters: {
    id: Semester['id']
    teachers: {
      id: Teacher['id']
      firstName: string
      lastName: string
      alias: string[]
    }[]
  }[]
}

const createCourseId = ({
  groupId,
  subjectId,
  type,
}: {
  groupId: ClassGroup['id'] | TeachingGroup['id']
  subjectId: Subject['id']
  type: 'classGroup' | 'teachingGroup'
}): CourseListItem['id'] => {
  return `${subjectId}/${type === 'classGroup' ? 'c' : 't'}/${groupId}` as CourseListItem['id']
}

export const useCourseList = (mode: 'ALL' | 'MY_COURSES'): CourseListItem[] => {
  const activeSchoolYear = useActiveSchoolYear()
  const { data: session } = useSession()

  const { data: subjectSemesters } = useLiveSuspenseQuery({
    query: (q) =>
      q
        .from({ ss: subjectSemesterCollection })
        .where(({ ss }) => eq(ss.schoolYearId, activeSchoolYear.schoolYearId))
        .where(({ ss }) => eq(ss.active, true)),
  })

  const { data: curriculumItemSemesters } = useLiveSuspenseQuery({
    query: (q) =>
      q
        .from({ cis: curriculumItemSemesterCollection })
        .where(({ cis }) =>
          and(
            eq(cis.schoolYearId, activeSchoolYear.schoolYearId),
            eq(cis.active, true)
          )
        ),
  })

  const { data: curriculumItems } = useLiveSuspenseQuery({
    query: (q) => q.from({ ci: curriculumItemCollection }),
  })

  const { data: subjects } = useLiveSuspenseQuery({
    query: (q) => q.from({ s: subjectCollection }),
  })

  const { data: teachingGroups } = useLiveSuspenseQuery({
    query: (q) =>
      q
        .from({ tg: teachingGroupCollection })
        .where(({ tg }) => eq(tg.schoolYearId, activeSchoolYear.schoolYearId)),
  })

  const { data: classGroups } = useLiveSuspenseQuery({
    query: (q) =>
      q
        .from({ cg: classGroupCollection })
        .where(({ cg }) => eq(cg.schoolYearId, activeSchoolYear.schoolYearId)),
  })

  const { data: teacherSubjectAssignments } = useLiveSuspenseQuery({
    query: (q) =>
      q
        .from({ ct: teacherSubjectAssignmentCollection })
        .where(({ ct }) => eq(ct.schoolYearId, activeSchoolYear.schoolYearId)),
  })

  const { data: teachers } = useLiveSuspenseQuery({
    query: (q) => q.from({ t: teacherCollection }),
  })

  return useMemo(() => {
    const semesterSettings = activeSchoolYear.semester?.settings

    if (!semesterSettings) {
      return [] as CourseListItem[]
    }

    const curriculumItemMap = new Map(curriculumItems.map((ci) => [ci.id, ci]))
    const teachersMap = new Map(teachers.map((t) => [t.id, t]))

    const subjectSemestersBySubject = new Map<string, SubjectSemesterOutput[]>()
    subjectSemesters.forEach((row) => {
      subjectSemestersBySubject.getOrInsert(row.subjectId, []).push(row)
    })

    const groupingModeByCurriculumItemSemesterId = new Map(
      curriculumItemSemesters.map((cis) => [cis.id, cis.groupingMode])
    )

    // Unique class groups per grade level (deduplicate across semesters)
    const classGroupsByGradeLevel = new Map<
      GradeLevel,
      Map<
        ClassGroup['id'],
        {
          classGroupId: ClassGroup['id']
          displayName: string
        }
      >
    >()

    classGroups.forEach((cg) => {
      classGroupsByGradeLevel
        .getOrInsert(cg.gradeLevel, new Map())
        .getOrInsert(cg.id, {
          classGroupId: cg.id,
          displayName: createClassGroupDisplayName({
            gradeLevel: cg.gradeLevel,
            index: cg.index,
          }),
        })
    })

    const courseMap = new Map<CourseListItem['id'], CourseListItem>()

    subjects.forEach((subject) => {
      const curriculumItem = curriculumItemMap.get(subject.curriculumItemId)
      if (!curriculumItem) {
        return
      }

      const subjectSemestersForSubject =
        subjectSemestersBySubject.get(subject.id) ?? []

      if (subjectSemestersForSubject.length === 0) {
        return
      }

      const gradeLevelSubjects = subjectSemestersForSubject
        .filter(
          (subjectSemester) =>
            subjectSemester.gradeLevel >= semesterSettings.minGradeLevel &&
            subjectSemester.gradeLevel <= semesterSettings.maxGradeLevel
        )
        .flatMap((subjectSemester) => {
          const groupingMode = groupingModeByCurriculumItemSemesterId.get(
            createCurriculumItemSemesterId(subjectSemester)
          )

          // the curriculum item semester is deleted or inactive
          if (!groupingMode) {
            return []
          }

          return {
            gradeLevel: subjectSemester.gradeLevel,
            subjectConfig: { groupingMode },
            subjectSemester,
          }
        })

      gradeLevelSubjects.forEach(
        ({ subjectSemester, gradeLevel, subjectConfig }) => {
          if (subjectConfig.groupingMode === 'group') {
            teachingGroups
              .filter((tg) => tg.subjectId === subject.id)
              .forEach((teachingGroup) => {
                const courseId = createCourseId({
                  groupId: teachingGroup.id,
                  subjectId: subject.id,
                  type: 'teachingGroup',
                })

                if (!courseMap.has(courseId)) {
                  const displayName = createTeachingGroupSuffix({
                    gradeLevels: teachingGroup.gradeLevels,
                    teachingGroupIndex: teachingGroup.index,
                  })

                  courseMap.set(courseId, {
                    classGroup: null,
                    classGroupDisplayName: '',
                    displayName,
                    gradeLevels: teachingGroup.gradeLevels,
                    id: courseId,
                    schoolYearId: activeSchoolYear.schoolYearId,
                    semesters: [],
                    singleGradeLevel: teachingGroup.gradeLevels.join(', '),
                    subject: {
                      displayName: subject.displayName,
                      id: subject.id,
                    },
                    teachingGroup: {
                      id: teachingGroup.id,
                    },
                    teachingGroupDisplayName: displayName,
                  })
                }

                const semesterTeacherIds = [
                  ...new Set(
                    teacherSubjectAssignments
                      .map((ct) => ct)
                      .filter(
                        (ct) =>
                          ct.subjectId === subject.id &&
                          ct.teachingGroupId === teachingGroup.id &&
                          ct.semesterId === subjectSemester.semesterId
                      )
                      .map((ct) => ct.teacherId)
                  ),
                ]

                courseMap.get(courseId)?.semesters.push({
                  id: subjectSemester.semesterId,
                  teachers: semesterTeacherIds.flatMap((tid) => {
                    const t = teachersMap.get(tid)
                    return t
                      ? [
                          {
                            alias: t.alias,
                            firstName: t.firstName,
                            id: t.id,
                            lastName: t.lastName,
                          },
                        ]
                      : []
                  }),
                })
              })
          } else {
            const classGroupsForGrade = [
              ...(classGroupsByGradeLevel.get(gradeLevel)?.values() ?? []),
            ]

            classGroupsForGrade.forEach(
              ({ classGroupId, displayName: classGroupDisplayName }) => {
                const courseId = createCourseId({
                  groupId: classGroupId,
                  subjectId: subject.id,
                  type: 'classGroup',
                })

                if (!courseMap.has(courseId)) {
                  courseMap.set(courseId, {
                    classGroup: {
                      gradeLevel,
                      gradeLevelString: gradeLevel.toString().padStart(2, '0'),
                      id: classGroupId,
                    },
                    classGroupDisplayName,
                    displayName: `${subject.displayName} (${classGroupDisplayName})`,
                    gradeLevels: [gradeLevel],
                    id: courseId,
                    schoolYearId: activeSchoolYear.schoolYearId,
                    semesters: [],
                    singleGradeLevel: gradeLevel,
                    subject: {
                      displayName: subject.displayName,
                      id: subject.id,
                    },
                    teachingGroup: null,
                    teachingGroupDisplayName: '',
                  })
                }

                const semesterTeacherIds = [
                  ...new Set(
                    teacherSubjectAssignments
                      .map((ct) => ct)
                      .filter(
                        (ct) =>
                          ct.subjectId === subject.id &&
                          ct.classGroupId === classGroupId &&
                          ct.semesterId === subjectSemester.semesterId
                      )
                      .map((ct) => ct.teacherId)
                  ),
                ]

                courseMap.get(courseId)?.semesters.push({
                  id: subjectSemester.semesterId,
                  teachers: semesterTeacherIds.flatMap((tid) => {
                    const t = teachersMap.get(tid)
                    return t
                      ? [
                          {
                            alias: t.alias,
                            firstName: t.firstName,
                            id: t.id,
                            lastName: t.lastName,
                          },
                        ]
                      : []
                  }),
                })
              }
            )
          }
        }
      )
    })

    const results = [...courseMap.values()].filter(
      (course) => course.semesters.length > 0
    )

    const teacherId = session?.user.teacherId

    const filteredResults =
      mode === 'MY_COURSES'
        ? teacherId
          ? results.filter((course) =>
              course.semesters.some((sem) =>
                sem.teachers.some((t) => t.id === teacherId)
              )
            )
          : []
        : results

    const sortedResults = filteredResults.sort(
      (a, b) =>
        compare.string(a.subject.displayName, b.subject.displayName) ||
        compare.number(
          a.classGroup?.gradeLevel ?? Number.MAX_SAFE_INTEGER,
          b.classGroup?.gradeLevel ?? Number.MAX_SAFE_INTEGER
        ) ||
        compare.string(a.classGroupDisplayName, b.classGroupDisplayName) ||
        compare.string(a.teachingGroupDisplayName, b.teachingGroupDisplayName)
    )

    return sortedResults
  }, [
    activeSchoolYear,
    subjectSemesters,
    curriculumItemSemesters,
    curriculumItems,
    subjects,
    classGroups,
    teachingGroups,
    teacherSubjectAssignments,
    teachers,
    mode,
    session,
  ])
}
