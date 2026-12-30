import { first, range } from 'remeda'
import type { SemesterWithIndex } from '../../../aggregates/semester.js'
import type { ClassGroup } from '../../class-group/class-group.js'
import type { GradeLevel } from '../../gradelevel/gradelevel.js'
import type { SchoolYearId } from '../../semester/school-year-id.js'
import type { Semester } from '../../semester/semester.js'
import type { Student } from '../../student/student.js'
import { createStudentSemesterId } from '../../student-semester/student-semester.js'

export const DOCUMENT_GRADE_LEVEL_COUNT = 2

export const DOCUMENT_SCHOOL_YEAR_LOOKBACK = 4

export const DOCUMENT_MULTI_SCHOOL_YEAR_MIN_GRADE_LEVEL = 12

export type DocumentSemesterCandidate = Pick<
  SemesterWithIndex,
  'id' | 'schoolYearId' | 'index'
>

export type DocumentStudentSemesterCandidate = {
  studentId: Student['id']
  semesterId: Semester['id']
  classGroupId: ClassGroup['id'] | null
}

export type DocumentClassGroupCandidate = Pick<ClassGroup, 'id' | 'gradeLevel'>

export type DocumentSemesterSelection<S extends DocumentSemesterCandidate> = {
  semester: S
  classGroupId: ClassGroup['id']
  gradeLevel: GradeLevel
}

export const getDocumentSchoolYearIds = (
  activeSchoolYearId: SchoolYearId
): SchoolYearId[] =>
  range(0, DOCUMENT_SCHOOL_YEAR_LOOKBACK).map(
    (_, index) => (activeSchoolYearId - index) as SchoolYearId
  )

// Resolves the semesters (incl. class group and GradeLevel) per student for the document data.
// Per GradeLevel the newest school year is used, gaps are skipped, and at most DOCUMENT_GRADE_LEVEL_COUNT GradeLevels are considered.
// This ensures that even if a student has repeated a GradeLevel, only the newest school year is used for that GradeLevel.
// Only students in GradeLevel DOCUMENT_MULTI_SCHOOL_YEAR_MIN_GRADE_LEVEL or higher get semesters of previous school years;
// all others get only the active school year.
export const resolveStudentDocumentSemesters = <
  S extends DocumentSemesterCandidate,
>({
  activeSemesterId,
  semesters,
  studentSemesters,
  classGroups,
}: {
  activeSemesterId: Semester['id']
  semesters: S[]
  studentSemesters: DocumentStudentSemesterCandidate[]
  classGroups: DocumentClassGroupCandidate[]
}): Map<Student['id'], DocumentSemesterSelection<S>[]> => {
  const activeSemester = semesters.find((s) => s.id === activeSemesterId)

  if (!activeSemester) {
    return new Map()
  }

  const documentSchoolYearIds = new Set(
    getDocumentSchoolYearIds(activeSemester.schoolYearId)
  )

  const semestersBySchoolYearId = new Map<SchoolYearId, S[]>()

  semesters
    .filter((s) => documentSchoolYearIds.has(s.schoolYearId))
    .forEach((s) => {
      semestersBySchoolYearId.getOrInsert(s.schoolYearId, []).push(s)
    })

  const schoolYearIdsNewestFirst = Array.from(
    semestersBySchoolYearId.keys()
  ).toSorted((a, b) => b - a)

  const gradeLevelByClassGroupId = new Map(
    classGroups.map((classGroup) => [classGroup.id, classGroup.gradeLevel])
  )

  const studentSemesterMap = new Map(
    studentSemesters.map((ss) => [
      createStudentSemesterId({
        semesterId: ss.semesterId,
        studentId: ss.studentId,
      }),
      ss,
    ])
  )

  const studentIds = Array.from(
    new Set(studentSemesters.map((ss) => ss.studentId))
  )

  const result = new Map(
    studentIds.map((studentId) => {
      const getClassGroupIdOfSemester = (semesterId: Semester['id']) =>
        studentSemesterMap.get(
          createStudentSemesterId({ semesterId, studentId })
        )?.classGroupId ?? null

      const { selections } = schoolYearIdsNewestFirst.reduce<{
        selections: DocumentSemesterSelection<S>[][]
        takenGradeLevels: Set<GradeLevel>
      }>(
        (acc, schoolYearId) => {
          if (acc.takenGradeLevels.size >= DOCUMENT_GRADE_LEVEL_COUNT) {
            return acc
          }

          const yearSemesters = (
            semestersBySchoolYearId.get(schoolYearId) ?? []
          ).toSorted((a, b) => a.index - b.index)

          const latestMembership = first(
            yearSemesters.toReversed().flatMap((semester) => {
              const classGroupId = getClassGroupIdOfSemester(semester.id)
              return classGroupId ? [classGroupId] : []
            })
          )

          const gradeLevel = latestMembership
            ? gradeLevelByClassGroupId.get(latestMembership)
            : undefined

          if (
            !latestMembership ||
            !gradeLevel ||
            acc.takenGradeLevels.has(gradeLevel)
          ) {
            return acc
          }

          return {
            selections: [
              ...acc.selections,
              yearSemesters.map((semester) => ({
                classGroupId:
                  getClassGroupIdOfSemester(semester.id) ?? latestMembership,
                gradeLevel,
                semester,
              })),
            ],
            takenGradeLevels: new Set([...acc.takenGradeLevels, gradeLevel]),
          }
        },
        { selections: [], takenGradeLevels: new Set() }
      )

      const chronologicalSelections = selections.toReversed().flat()

      const activeSchoolYearGradeLevel = chronologicalSelections.find(
        (selection) =>
          selection.semester.schoolYearId === activeSemester.schoolYearId
      )?.gradeLevel

      const includesPreviousSchoolYears =
        activeSchoolYearGradeLevel !== undefined &&
        activeSchoolYearGradeLevel >= DOCUMENT_MULTI_SCHOOL_YEAR_MIN_GRADE_LEVEL

      return [
        studentId,
        includesPreviousSchoolYears
          ? chronologicalSelections
          : chronologicalSelections.filter(
              (selection) =>
                selection.semester.schoolYearId === activeSemester.schoolYearId
            ),
      ] as const
    })
  )

  return result
}
