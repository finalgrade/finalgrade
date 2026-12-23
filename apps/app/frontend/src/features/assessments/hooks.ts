import type { Assessment } from '@repo/api/library/entites/assessment/assessment.js'
import type { CalculationConfig } from '@repo/api/library/entites/calculation-settings/calculation-config.js'
import type { CalculationSetting } from '@repo/api/library/entites/calculation-settings/calculation-settings.js'
import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createGradeId } from '@repo/api/library/entites/grade/grade-id.js'
import { DEFAULT_GRADE_SCALE } from '@repo/api/library/entites/grade-scale/default-grade-labels.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS } from '@repo/api/library/entites/student-subject-semester/grades.js'
import { createStudentSubjectSemesterId } from '@repo/api/library/entites/student-subject-semester/student-subject-semester-id.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import type { AssessmentOutput } from '@repo/api/library/services/assessment/dto/output.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import type { StudentOutput } from '@repo/api/library/services/student/dto/output.js'
import type { StudentSemesterOutput } from '@repo/api/library/services/student-semester/dto/output.js'
import type { StudentSubjectSemesterOutput } from '@repo/api/library/services/student-subject-semester/dto/output.js'
import { createTeachingGroupSuffix } from '@repo/api/library/services/teaching-groups/helper.js'
import { getByKey } from '@repo/utils'
import {
  and,
  eq,
  inArray,
  isNull,
  not,
  pooledLiveQueries,
  useLiveQuery,
} from '@tanstack/react-db'
import { useSearch } from '@tanstack/react-router'
import { useMemo } from 'react'
import { unique } from 'remeda'
import { assessmentCollection } from '@/api/db/assessment.js'
import { calculationSettingsCollection } from '@/api/db/calculation-settings.js'
import { classGroupCollection } from '@/api/db/class-group.js'
import { gradeCollection } from '@/api/db/grade.js'
import { gradeScaleCollection } from '@/api/db/gradescale.js'
import { semesterCollection } from '@/api/db/semester.js'
import { studentCollection } from '@/api/db/student.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { studentSubjectAssignmentCollection } from '@/api/db/student-subject-assignment.js'
import { studentSubjectSemesterCollection } from '@/api/db/student-subject-semester.js'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { teacherCollection } from '@/api/db/teacher.js'
import { teacherSubjectAssignmentCollection } from '@/api/db/teacher-subject-assignment.js'
import { teachingGroupCollection } from '@/api/db/teaching-group.js'
import { useActiveSchoolYear, useHiddenStudents } from '@/api/queries.js'
import { useClassGroupHighestEducationTrack } from '@/api/use-education-track.js'

export const useCourseParams = (): {
  subjectId: Subject['id']
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
  semesterId: Semester['id']
  groupSheetTabId: 'student' | null
} => {
  const {
    subjectId,
    classGroupId,
    teachingGroupId,
    semesterIndex,
    groupSheetTabId,
  } = useSearch({
    from: '/_authenticated/courses/course',
  })

  const activeSchoolYear = useActiveSchoolYear()

  return useMemo(() => {
    const activeSemester = activeSchoolYear.semesters.find(
      (s) => s.id === activeSchoolYear.semesterId
    )

    const semesterId =
      activeSchoolYear.semesters[semesterIndex ?? activeSemester?.index ?? 0]
        ?.id ||
      activeSchoolYear.semesterId ||
      ('' as Semester['id'])

    return {
      classGroupId: classGroupId || null,
      groupSheetTabId: groupSheetTabId || null,
      semesterId,
      subjectId: subjectId || ('' as Subject['id']),
      teachingGroupId: teachingGroupId || null,
    }
  }, [
    subjectId,
    classGroupId,
    teachingGroupId,
    semesterIndex,
    groupSheetTabId,
    activeSchoolYear,
  ])
}

export const useCourseSubject = () => {
  const { subjectId } = useCourseParams()

  return useLiveQuery({
    query: (q) =>
      q
        .from({
          subject: subjectCollection,
        })
        .where(({ subject }) => eq(subject.id, subjectId))
        .findOne(),
  })
}

export const useCourseGroup = () => {
  const { classGroupId, teachingGroupId } = useCourseParams()

  const activeSchoolYear = useActiveSchoolYear()

  const { data: classGroup } = useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      if (!classGroupId) {
        return undefined
      }

      return q
        .from({
          group: classGroupCollection,
        })
        .where(({ group }) =>
          and(
            eq(group.schoolYearId, activeSchoolYear.schoolYearId),
            eq(group.id, classGroupId)
          )
        )
        .findOne()
    },
  })

  const { data: teachingGroup } = useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      if (!teachingGroupId) {
        return undefined
      }

      return q
        .from({
          group: teachingGroupCollection,
        })
        .where(({ group }) =>
          and(
            eq(group.schoolYearId, activeSchoolYear.schoolYearId),
            eq(group.id, teachingGroupId)
          )
        )
        .findOne()
    },
  })

  const highestEducationTrackMap = useClassGroupHighestEducationTrack()

  return useMemo(() => {
    if (classGroupId) {
      const highestEducationTrack =
        highestEducationTrackMap.get(classGroupId) ?? 'PRIMARY'

      return {
        displayName: classGroup
          ? createClassGroupDisplayName({
              gradeLevel: classGroup.gradeLevel,
              index: classGroup.index,
            })
          : '',
        educationTrack: highestEducationTrack,
        gradeLevels: classGroup ? [classGroup.gradeLevel] : [],
      }
    }

    return {
      displayName: teachingGroup
        ? createTeachingGroupSuffix({
            gradeLevels: teachingGroup.gradeLevels,
            teachingGroupIndex: teachingGroup.index || 0,
          })
        : '',
      educationTrack: 'PRIMARY',
      gradeLevels: teachingGroup?.gradeLevels || [],
    }
  }, [classGroup, teachingGroup, classGroupId, highestEducationTrackMap])
}

export const useTeacherSubjectAssignments = () => {
  const { subjectId, classGroupId, teachingGroupId, semesterId } =
    useCourseParams()

  const activeSchoolYear = useActiveSchoolYear()

  return useLiveQuery({
    query: (q) => {
      let subCollection = q
        .from({
          teacherSubjectAssignment: teacherSubjectAssignmentCollection,
        })
        .leftJoin(
          {
            teacher: teacherCollection,
          },
          ({ teacherSubjectAssignment, teacher }) =>
            eq(teacherSubjectAssignment.teacherId, teacher.id)
        )
        .where(({ teacherSubjectAssignment }) =>
          and(
            eq(
              teacherSubjectAssignment.schoolYearId,
              activeSchoolYear.schoolYearId
            ),
            eq(teacherSubjectAssignment.semesterId, semesterId),
            eq(teacherSubjectAssignment.subjectId, subjectId)
          )
        )

      if (classGroupId) {
        subCollection = subCollection.where(({ teacherSubjectAssignment }) =>
          eq(teacherSubjectAssignment.classGroupId, classGroupId)
        )
      } else {
        subCollection = subCollection.where(({ teacherSubjectAssignment }) =>
          eq(teacherSubjectAssignment.teachingGroupId, teachingGroupId)
        )
      }

      return subCollection
    },
  })
}

export interface CourseStudent {
  id: StudentOutput['id']
  firstName: StudentOutput['firstName']
  lastName: StudentOutput['lastName']
  semesterId: StudentSemesterOutput['semesterId']
  schoolYearId: StudentSemesterOutput['schoolYearId']
  educationTrack: EducationTrack
  achievementLevel: StudentSubjectSemesterOutput['achievementLevel']
  classGroup: {
    id: ClassGroup['id']
    gradeLevel: GradeLevel
    displayName: string
  }
}

export const useSubjectSemestersOfStudent = ({
  subjectId,
  hiddenStudents,
  studentIds,
  semesterId,
}: {
  subjectId: Subject['id']
  hiddenStudents: Student['id'][]
  studentIds: Student['id'][]
  semesterId: Semester['id']
}) => {
  return useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      if (!semesterId || !subjectId || studentIds.length === 0) {
        return undefined
      }

      return q
        .from({
          s: studentSubjectSemesterCollection,
        })
        .where(({ s }) =>
          and(
            eq(s.semesterId, semesterId),
            eq(s.subjectId, subjectId),
            inArray(s.studentId, studentIds),
            not(inArray(s.studentId, hiddenStudents))
          )
        )
        .select(({ s }) => ({
          achievementLevel: s.achievementLevel,
          semesterId: s.semesterId,
          studentId: s.studentId,
        }))
    },
  })
}

export const useStudentsOfClassGroup = (
  classGroupId: ClassGroup['id'] | null
): CourseStudent[] => {
  const { semesterId, subjectId } = useCourseParams()
  const activeSchoolYear = useActiveSchoolYear()

  const hiddenStudents = useHiddenStudents({ semesterId })

  const { data } = useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      if (!classGroupId) {
        return undefined
      }

      const classGroupSubCollection = q
        .from({
          classGroup: classGroupCollection,
        })
        .where(({ classGroup }) =>
          and(
            eq(classGroup.id, classGroupId),
            eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )

      return q
        .from({
          studentSemester: studentSemesterCollection,
        })
        .innerJoin(
          {
            student: studentCollection,
          },
          ({ studentSemester, student }) =>
            eq(studentSemester.studentId, student.id)
        )
        .innerJoin(
          {
            classGroup: classGroupSubCollection,
          },
          ({ studentSemester, classGroup }) =>
            eq(studentSemester.classGroupId, classGroup.id)
        )
        .where(({ studentSemester }) =>
          and(
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
            eq(studentSemester.semesterId, semesterId),
            eq(studentSemester.classGroupId, classGroupId),
            not(inArray(studentSemester.studentId, hiddenStudents))
          )
        )
        .where(({ classGroup }) =>
          and(
            eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId),
            eq(classGroup.id, classGroupId)
          )
        )
        .orderBy(({ student }) => [student.lastName, student.firstName], 'asc')
    },
  })

  const studentIds = useMemo(() => data?.map((d) => d.student.id) || [], [data])

  const { data: studentSubjectSemesters = [] } = useSubjectSemestersOfStudent({
    hiddenStudents,
    semesterId,
    studentIds,
    subjectId,
  })

  return useMemo(() => {
    const studentSubjectSemestersMap = new Map(
      studentSubjectSemesters.map((s) => [s.studentId, s] as const)
    )

    return (
      data?.map(
        ({ student, studentSemester, classGroup }) =>
          ({
            achievementLevel:
              studentSubjectSemestersMap.get(student.id)?.achievementLevel ||
              null,
            classGroup: {
              displayName: createClassGroupDisplayName({
                gradeLevel: classGroup.gradeLevel,
                index: classGroup.index,
              }),
              gradeLevel: classGroup.gradeLevel,
              id: classGroup.id,
            },
            educationTrack: studentSemester.config.educationTrack,
            firstName: student.firstName,
            id: student.id,
            lastName: student.lastName,
            schoolYearId: studentSemester.schoolYearId,
            semesterId: studentSemester.semesterId,
          }) satisfies CourseStudent
      ) || []
    )
  }, [data, studentSubjectSemesters])
}

export const useStudentsOfTeachingGroup = (
  teachingGroupId: TeachingGroup['id'] | null
): CourseStudent[] => {
  const { semesterId, subjectId } = useCourseParams()

  const activeSchoolYear = useActiveSchoolYear()

  const hiddenStudents = useHiddenStudents({ semesterId })

  const { data } = useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      if (!teachingGroupId) {
        return undefined
      }

      const classGroupSubCollection = q
        .from({
          classGroup: classGroupCollection,
        })
        .where(({ classGroup }) =>
          eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId)
        )

      return (
        q
          .from({
            studentSubjectAssignment: studentSubjectAssignmentCollection,
          })
          .innerJoin(
            {
              teachingGroup: teachingGroupCollection,
            },
            ({ studentSubjectAssignment, teachingGroup }) =>
              eq(studentSubjectAssignment.teachingGroupId, teachingGroup.id)
          )
          .innerJoin(
            {
              studentSemester: studentSemesterCollection,
            },
            ({ studentSubjectAssignment, studentSemester }) =>
              eq(studentSubjectAssignment.studentId, studentSemester.studentId)
          )
          // workaround: and() in join conditions not yet supported by tanstack-db
          .where(({ studentSemester }) =>
            and(
              eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
              eq(studentSemester.semesterId, semesterId)
            )
          )
          .innerJoin(
            {
              student: studentCollection,
            },
            ({ studentSubjectAssignment, student }) =>
              eq(studentSubjectAssignment.studentId, student.id)
          )
          .innerJoin(
            {
              classGroup: classGroupSubCollection,
            },
            ({ studentSemester, classGroup }) =>
              eq(studentSemester.classGroupId, classGroup.id)
          )
          .where(
            ({
              studentSubjectAssignment,
              studentSemester,
              classGroup,
              teachingGroup,
            }) =>
              and(
                eq(
                  studentSubjectAssignment.schoolYearId,
                  activeSchoolYear.schoolYearId
                ),
                eq(studentSubjectAssignment.semesterId, semesterId),

                eq(teachingGroup.id, teachingGroupId),

                eq(studentSubjectAssignment.teachingGroupId, teachingGroupId),
                eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
                eq(studentSemester.semesterId, semesterId),
                eq(classGroup.schoolYearId, studentSemester.schoolYearId),
                eq(classGroup.id, studentSemester.classGroupId),
                not(inArray(studentSemester.studentId, hiddenStudents))
              )
          )
          .orderBy(
            ({ student }) => [student.lastName, student.firstName],
            'asc'
          )
      )
    },
  })

  const studentIds = useMemo(() => data?.map((d) => d.student.id) || [], [data])

  const { data: studentSubjectSemesters = [] } = useSubjectSemestersOfStudent({
    hiddenStudents,
    semesterId,
    studentIds,
    subjectId,
  })

  return useMemo(() => {
    const studentSubjectSemestersMap = new Map(
      studentSubjectSemesters.map((s) => [s.studentId, s] as const)
    )

    return (
      data?.map(({ student, studentSemester, classGroup }) => ({
        achievementLevel:
          studentSubjectSemestersMap.get(student.id)?.achievementLevel || null,
        classGroup: {
          displayName: createClassGroupDisplayName({
            gradeLevel: classGroup.gradeLevel,
            index: classGroup.index,
          }),
          gradeLevel: classGroup.gradeLevel,
          id: classGroup.id,
        },
        educationTrack: studentSemester.config.educationTrack,
        firstName: student.firstName,
        id: student.id,
        lastName: student.lastName,
        schoolYearId: studentSemester.schoolYearId,
        semesterId: studentSemester.semesterId,
      })) || []
    )
  }, [data, studentSubjectSemesters])
}

export const useStudentsOfGroup = ({
  classGroupId,
  teachingGroupId,
}: {
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
}): CourseStudent[] => {
  const studentsOfClassGroup = useStudentsOfClassGroup(classGroupId)
  const studentsOfTeachingGroup = useStudentsOfTeachingGroup(teachingGroupId)

  if (classGroupId) {
    return studentsOfClassGroup
  }

  if (teachingGroupId) {
    return studentsOfTeachingGroup
  }

  return []
}

export const useCourseStudents = (): CourseStudent[] => {
  const { classGroupId, teachingGroupId } = useCourseParams()
  return useStudentsOfGroup({ classGroupId, teachingGroupId })
}

export const useSubjectSemester = ({
  subjectId,
  schoolYearId,
  semesterId,
  educationTrack,
  gradeLevel,
}: {
  subjectId: Subject['id']
  schoolYearId: SchoolYearId
  semesterId: Semester['id']
  educationTrack: EducationTrack | null
  gradeLevel: GradeLevel
}) => {
  return useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      if (!subjectId || !schoolYearId || !semesterId || !educationTrack) {
        return undefined
      }

      return q
        .from({
          subjectSemester: subjectSemesterCollection,
        })
        .where(({ subjectSemester }) =>
          and(
            eq(subjectSemester.subjectId, subjectId),
            eq(subjectSemester.schoolYearId, schoolYearId),
            eq(subjectSemester.semesterId, semesterId),
            eq(subjectSemester.educationTrack, educationTrack),
            eq(subjectSemester.gradeLevel, gradeLevel)
          )
        )
        .findOne()
    },
  })
}

export const useSubjectSemesters = ({
  subjectId,
  semesterId,
}: {
  subjectId: Subject['id']
  semesterId: Semester['id']
}) => {
  const activeSchoolYear = useActiveSchoolYear()

  return useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      if (!subjectId || !semesterId) {
        return undefined
      }

      return q
        .from({
          subjectSemester: subjectSemesterCollection,
        })
        .where(({ subjectSemester }) =>
          and(
            eq(subjectSemester.subjectId, subjectId),
            eq(subjectSemester.schoolYearId, activeSchoolYear.schoolYearId),
            eq(subjectSemester.semesterId, semesterId),
            eq(subjectSemester.active, true)
          )
        )
    },
  })
}

const useAssessmentsOfStudents = (studentIds: Student['id'][]) => {
  const { subjectId } = useCourseParams()

  const activeSchoolYear = useActiveSchoolYear()

  return useLiveQuery({
    query: (q) => {
      if (studentIds.length === 0) {
        return undefined
      }

      if (!subjectId) {
        return undefined
      }

      const assessmentsOfSubject = q
        .from({
          a: assessmentCollection,
        })
        .where(({ a }) => eq(a.subjectId, subjectId))
        .where(({ a }) => eq(a.schoolYearId, activeSchoolYear.schoolYearId))

      const query = q
        .from({
          g: gradeCollection,
        })
        .innerJoin(
          {
            a: assessmentsOfSubject,
          },
          ({ g, a }) => eq(g.assessmentId, a.id)
        )
        .where(({ g }) =>
          and(inArray(g.studentId, studentIds), not(isNull(g.value)))
        )
        //.groupBy(groupKeys(({ g }) => g.assessmentId))
        .orderBy(({ a }) => a.createdAt, 'asc')

      return query
    },
  })
}

export const useAssessments = (): AssessmentOutput[] => {
  const courseStudents = useCourseStudents()
  return useAssessmentsForStudents(courseStudents)
}

export const useAssessmentsForStudents = (
  courseStudents: CourseStudent[]
): AssessmentOutput[] => {
  const { subjectId, classGroupId, teachingGroupId } = useCourseParams()
  const activeSchoolYear = useActiveSchoolYear()

  const assessments = useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      if (!subjectId || (!classGroupId && !teachingGroupId)) {
        return null
      }

      let query = q
        .from({
          a: assessmentCollection,
        })
        .where(({ a }) => eq(a.schoolYearId, activeSchoolYear.schoolYearId))
        .where(({ a }) => eq(a.subjectId, subjectId))

      if (classGroupId) {
        query = query.where(({ a }) => eq(a.classGroupId, classGroupId))
      } else if (teachingGroupId) {
        query = query.where(({ a }) => eq(a.teachingGroupId, teachingGroupId))
      }

      return query
    },
  })

  const studentIds = useMemo(
    () => courseStudents.map((s) => s.id),
    [courseStudents]
  )

  const assessmentsOfStudents = useAssessmentsOfStudents(studentIds)

  return useMemo(() => {
    if (!assessments.isReady && assessmentsOfStudents.isReady) {
      return []
    }

    const assessmentMap = new Map(assessments.data?.map((a) => [a.id, a]))

    assessmentsOfStudents.data?.forEach(({ a }) => {
      if (a && !assessmentMap.has(a.id)) {
        assessmentMap.set(a.id, a)
      }
    })

    return Array.from(assessmentMap.values()).sort((a, b) => {
      return (
        new Date(a.writtenAt || a.createdAt).getTime() -
        new Date(b.writtenAt || b.createdAt).getTime()
      )
    })
  }, [
    assessments.data,
    assessments.isReady,
    assessmentsOfStudents.data,
    assessmentsOfStudents.isReady,
  ])
}

export const useAssessment = (assessmentId: Assessment['id'] | null) => {
  return useLiveQuery({
    query: (q) => {
      if (!assessmentId) {
        return undefined
      }

      return q
        .from({
          a: assessmentCollection,
        })
        .where(({ a }) => eq(a.id, assessmentId))
        .findOne()
    },
  })
}

export const useStudentSemesters = (studentId: Student['id']) => {
  const activeSchoolYear = useActiveSchoolYear()

  return useLiveQuery({
    query: (q) => {
      const classGroupSubCollection = q
        .from({
          classGroup: classGroupCollection,
        })
        .where(({ classGroup }) =>
          eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId)
        )

      return q
        .from({
          studentSemester: studentSemesterCollection,
        })
        .innerJoin(
          {
            classGroup: classGroupSubCollection,
          },
          ({ studentSemester, classGroup }) =>
            eq(studentSemester.classGroupId, classGroup.id)
        )
        .where(({ studentSemester, classGroup }) =>
          and(
            eq(studentSemester.studentId, studentId),
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId),
            eq(studentSemester.classGroupId, classGroup.id)
          )
        )
    },
  })
}

export const useGrade = ({
  studentId,
  assessmentId,
}: {
  studentId: Student['id']
  assessmentId: Assessment['id']
}) => {
  const gradeId = createGradeId({
    assessmentId,
    studentId,
  })

  return useLiveQuery({
    query: (q) =>
      q
        .from({
          g: gradeCollection,
        })
        .where(({ g }) =>
          and(eq(g.id, gradeId), eq(g.assessmentId, assessmentId))
        )
        .findOne(),
  })
}

export interface GradeLevelCalculationConfig {
  gradeLevel: number
  educationTrack: EducationTrack
  bestGrade: number
  worstGrade: number
  allowSuffixes: boolean
  categories: CalculationConfig['categories']
}

export const useCalculationConfigByGradeLevelAndEducationTrack =
  (): GradeLevelCalculationConfig[] => {
    const group = useCourseGroup()

    const { subjectId, semesterId } = useCourseParams()

    const { data: subjectSemesters = [] } = useSubjectSemesters({
      semesterId,
      subjectId,
    })

    const { data: calculationSettings } = useLiveQuery({
      pool: pooledLiveQueries,
      query: (q) =>
        q.from({
          calculationSettings: calculationSettingsCollection,
        }),
    })

    const { data: gradeScales } = useLiveQuery({
      query: (q) => q.from({ gradeScale: gradeScaleCollection }),
    })

    const calculationSettingsMap = useMemo(() => {
      return new Map(calculationSettings.map((c) => [c.id, c] as const))
    }, [calculationSettings])

    const gradeScalesMap = useMemo(() => {
      return new Map(gradeScales.map((scale) => [scale.id, scale] as const))
    }, [gradeScales])

    const result = useMemo(() => {
      return subjectSemesters
        .filter((subjectSemester) =>
          group.gradeLevels.includes(subjectSemester.gradeLevel)
        )
        .map((subjectSemester) => {
          const calculationSetting = calculationSettingsMap.get(
            subjectSemester.calculationSettingsId ||
              ('' as CalculationSetting['id'])
          )

          const calculationSettingConfig = calculationSetting?.config

          const categories = calculationSettingConfig?.categories || {}

          const gradeScale = calculationSetting
            ? gradeScalesMap.get(calculationSetting.gradeScaleId) ||
              DEFAULT_GRADE_SCALE
            : DEFAULT_GRADE_SCALE

          return {
            allowSuffixes:
              calculationSettingConfig?.suffixes?.allowInput ?? true,
            bestGrade: gradeScale.bestGrade,
            categories,
            educationTrack: subjectSemester.educationTrack,
            gradeLevel: subjectSemester.gradeLevel,
            worstGrade: gradeScale.worstGrade,
          } satisfies GradeLevelCalculationConfig
        })
    }, [
      group.gradeLevels,
      subjectSemesters,
      calculationSettingsMap,
      gradeScalesMap,
    ])

    return result
  }

export const useGradesOfAssessments = (assessmentIds: Assessment['id'][]) => {
  return useLiveQuery({
    query: (q) => {
      if (assessmentIds.length === 0) {
        return undefined
      }

      return q
        .from({ grade: gradeCollection })
        .where(({ grade }) => inArray(grade.assessmentId, assessmentIds))
    },
  })
}

export const useGradesOfAssessment = (
  assessmentId: Assessment['id'] | null
) => {
  return useLiveQuery({
    query: (q) => {
      if (!assessmentId) {
        return undefined
      }

      return q
        .from({
          g: gradeCollection,
        })
        .where(({ g }) => eq(g.assessmentId, assessmentId))
    },
  })
}

export const useStudentSubjectSemesters = (
  semesterId: Semester['id'] | null
) => {
  const courseStudents = useCourseStudents()
  const studentIds = courseStudents.map((s) => s.id)

  const { subjectId } = useCourseParams()

  const { data: studentSubjectSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!semesterId) {
        return undefined
      }

      return q
        .from({
          s: studentSubjectSemesterCollection,
        })
        .where(({ s }) =>
          and(
            eq(s.semesterId, semesterId),
            eq(s.subjectId, subjectId),
            inArray(s.studentId, studentIds)
          )
        )
    },
  })

  const studentSubjectSemestersMap = useMemo(() => {
    return new Map(
      studentSubjectSemesters.map((s) => [s.studentId, s] as const)
    )
  }, [studentSubjectSemesters])

  return useMemo(() => {
    if (!semesterId || !subjectId) {
      return []
    }

    return courseStudents.map((student) => {
      const studentSubjectSemester =
        studentSubjectSemestersMap.get(student.id) || null

      if (!studentSubjectSemester) {
        const subjectSemesterId = createStudentSubjectSemesterId({
          semesterId,
          studentId: student.id,
          subjectId,
        })

        return {
          achievementLevel: null,
          grades: { ...STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS },
          id: subjectSemesterId,
          semesterId,
          studentId: student.id,
          subjectId,
          updatedAt: new Date().toISOString(),
        } satisfies StudentSubjectSemesterOutput
      }

      return studentSubjectSemester
    })
  }, [courseStudents, semesterId, subjectId, studentSubjectSemestersMap])
}

export interface CourseSemester {
  id: Semester['id']
  schoolYearId: SchoolYearId
  displayName: string
  index: number
  startsAt: string
  endsAt: string
}

export const useCourseSemesters = (): CourseSemester[] => {
  const activeSchoolYear = useActiveSchoolYear()

  const courseGroup = useCourseGroup()

  const { data: semesters } = useLiveQuery({
    pool: pooledLiveQueries,
    query: (q) => {
      return q
        .from({
          s: semesterCollection,
        })
        .where(({ s }) => eq(s.schoolYearId, activeSchoolYear.schoolYearId))
        .orderBy(({ s }) => s.startsAt, 'asc')
    },
  })

  return useMemo(
    () =>
      semesters.map((semester) => {
        const displayNames = unique(
          courseGroup.gradeLevels.map((gradeLevel) => {
            const applicability = getByKey(
              getByKey(
                semester.gradeLevelConfigByTrack,
                courseGroup.educationTrack
              ),
              gradeLevel
            )

            return applicability?.overrides.displayName ?? semester.displayName
          })
        )

        return {
          displayName: displayNames.join(' / '),
          endsAt: semester.endsAt,
          id: semester.id,
          index: semester.index,
          schoolYearId: semester.schoolYearId,
          startsAt: semester.startsAt,
        }
      }),
    [semesters, courseGroup.gradeLevels, courseGroup.educationTrack]
  )
}

export const useSelectedCourseSemester = (
  semesterId?: Semester['id'] | null
) => {
  const semesters = useCourseSemesters()

  if (!semesterId) {
    return null
  }

  return semesters.find((s) => s.id === semesterId) || null
}

export const useSemestersOfSchoolYear = (
  semesterId: Semester['id'] | null | undefined
) => {
  const { data: semester } = useLiveQuery({
    query: (q) => {
      if (!semesterId) {
        return undefined
      }

      return q
        .from({
          s: semesterCollection,
        })
        .where(({ s }) => eq(s.id, semesterId))
        .findOne()
    },
  })

  const schoolYearId = semester?.schoolYearId

  const { data: semesters } = useLiveQuery({
    query: (q) => {
      if (!semester) {
        return undefined
      }

      return q
        .from({
          s: semesterCollection,
        })
        .where(({ s }) => eq(s.schoolYearId, schoolYearId))
        .orderBy(({ s }) => s.startsAt, 'asc')
    },
  })

  return (
    semesters?.map((s) => ({
      displayName: s.displayName,
      endsAt: s.endsAt,
      id: s.id,
      schoolYearId: s.schoolYearId,
      startsAt: s.startsAt,
    })) || []
  )
}

export type GradeScale = 'good' | 'average' | 'poor'

export const getGradeScale = ({
  gradeValue,
  bestGrade,
  worstGrade,
}: {
  gradeValue: string | number
  bestGrade: number
  worstGrade: number
}): GradeScale | null => {
  const numericValue =
    typeof gradeValue === 'string' ? Number.parseFloat(gradeValue) : gradeValue

  if (Number.isNaN(numericValue)) {
    return null
  }

  if (bestGrade < worstGrade) {
    const range = worstGrade - bestGrade + 1
    const goodThreshold = bestGrade + Math.ceil(range / 3) - 1 + 0.49999
    const averageThreshold =
      bestGrade + Math.ceil((range * 2) / 3) - 1 + 0.49999

    if (numericValue <= goodThreshold) {
      return 'good'
    }
    if (numericValue <= averageThreshold) {
      return 'average'
    }
    return 'poor'
  }

  const range = bestGrade - worstGrade + 1
  const goodThreshold = bestGrade - Math.ceil(range / 3) + 1 - 0.49999
  const averageThreshold = bestGrade - Math.ceil((range * 2) / 3) + 1 - 0.49999

  if (numericValue >= goodThreshold) {
    return 'good'
  }
  if (numericValue >= averageThreshold) {
    return 'average'
  }
  return 'poor'
}

export const useGradeScaleByGradeLevel = ({
  gradeValue,
  gradeLevel,
  educationTrack,
}: {
  gradeValue: number | string
  gradeLevel: GradeLevel
  educationTrack: EducationTrack
}): GradeScale | null => {
  const calculationConfigByGradeLevelAndEducationTrack =
    useCalculationConfigByGradeLevelAndEducationTrack()

  return useMemo(() => {
    const configForGradeLevel =
      calculationConfigByGradeLevelAndEducationTrack.find(
        (c) =>
          c.gradeLevel === gradeLevel && c.educationTrack === educationTrack
      )
    if (!configForGradeLevel) {
      return null
    }

    return getGradeScale({
      bestGrade: configForGradeLevel.bestGrade,
      gradeValue,
      worstGrade: configForGradeLevel.worstGrade,
    })
  }, [
    calculationConfigByGradeLevelAndEducationTrack,
    gradeLevel,
    educationTrack,
    gradeValue,
  ])
}

export const useShowExamDialogButton = (): boolean => {
  const { subjectId, semesterId } = useCourseParams()

  const activeSchoolYear = useActiveSchoolYear()

  const isLastSemesterOfSchoolYear = activeSchoolYear.semesterId === semesterId

  const couseGroup = useCourseGroup()

  const { data: subjectSemesters = [] } = useSubjectSemesters({
    semesterId,
    subjectId,
  })

  const showExamDialogButton = useMemo(() => {
    return couseGroup.gradeLevels.some((gradeLevel) =>
      subjectSemesters.some(
        (config) => config.gradeLevel === gradeLevel && config.examEnabled
      )
    )
  }, [subjectSemesters, couseGroup.gradeLevels])

  return isLastSemesterOfSchoolYear && showExamDialogButton
}

export const useGradeLevelsThatCanGetGrades = (): Array<GradeLevel> => {
  const { subjectId, semesterId } = useCourseParams()

  const couseGroup = useCourseGroup()

  const { data: subjectSemesters = [] } = useSubjectSemesters({
    semesterId,
    subjectId,
  })

  const gradedGradeLevels = useMemo(() => {
    return unique(
      subjectSemesters
        .filter(
          (config) =>
            config.graded && couseGroup.gradeLevels.includes(config.gradeLevel)
        )
        .map((config) => config.gradeLevel)
    )
  }, [subjectSemesters, couseGroup.gradeLevels])

  return gradedGradeLevels
}
