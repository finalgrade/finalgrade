import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import { createTeacherSubjectAssignmentId } from '@repo/api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import type { ImportDataInput } from '@repo/api/library/services/import/dto/input.js'
import type {
  ImporterExistingDataOutput,
  ImporterParsingOutput,
  SubjectItemId,
} from '@repo/api/library/services/import/dto/output.js'
import type {
  ImporterParsingResult,
  SourceClassGroupId,
  SourceCourseId,
  SourceCourseSemesterId,
  SourceStudentId,
  SourceSubjectId,
  SourceTeacherId,
  SourceTeachingGroupId,
} from '@repo/api/library/services/import/importer/types.js'
import { createStoreContext } from '@repo/ui/lib/create-store-context.jsx'
import { createNanoId, inRange, rfdc, type Saluation } from '@repo/utils'
import { enableMapSet, produce } from 'immer'
import { useCallback } from 'react'
import { clamp, unique } from 'remeda'
import { persist, subscribeWithSelector } from 'zustand/middleware'
import { createWithEqualityFn as create } from 'zustand/traditional'
import { trpc } from '@/api/adapters/trpc.js'
import type { SearchBarValue } from '@/components/data-table/search-bar/types.js'
import { JSONwithMapSet } from '../helper/json-with-map.js'
import {
  matchClassGroup,
  matchCourseWithSubjectItem,
  matchStudent,
  matchSubject,
  matchTeacher,
  matchTeachingGroup,
} from '../helper/matcher.js'
import { normalizeTeachingGroupIndexes } from '../helper/normalize-teaching-groups.js'
import type {
  ImporterClassGroupResult,
  ImporterCourseResult,
  ImporterStudentResult,
  ImporterSubjectItemResult,
  ImporterSubjectResult,
  ImporterSubjectTeacherResult,
  ImporterTeacherResult,
  ImporterTeachingGroupResult,
  UnboundTeachingGroup,
} from './types.js'

enableMapSet()

interface MappingEntry<TargetId extends string, Override = unknown> {
  targetId: TargetId | null
  includeInImport: boolean
  includeInExport: boolean // whether this entity is included in export at all
  overrides?: Partial<Override>
}

interface CourseSlice {
  raw: Map<SourceCourseId, ImporterParsingResult['courses'][number]>
  mapping: Map<
    SourceCourseId,
    {
      subjectItemTargetId: SubjectItemId | null // the id of the subject-item this course is mapped to
      includeInImport: boolean
    }
  >
}

interface EntitySlice<
  SourceId extends string,
  TargetId extends string,
  Raw,
  Override = unknown,
> {
  raw: Map<
    SourceId,
    Raw & {
      generatedId: TargetId // the new id of this entity used when not mapped to an existing one
    }
  >
  mapping: Map<SourceId, MappingEntry<TargetId, Override>>
  includeInExport: boolean // whether this entity type is exported at all
}

// Helper to create empty entity
const createSlice = <
  SourceId extends string,
  TargetId extends string,
  Raw,
  Override = unknown,
>(): EntitySlice<SourceId, TargetId, Raw, Override> => ({
  includeInExport: false,
  mapping: new Map(),
  raw: new Map(),
})

export interface ImporterState {
  meta: {
    uploadStep: 'idle' | 'uploading' | 'error' | 'done'
    currentStep: number
    totalSteps: number
    settings: {
      showMatched: {
        classGroups: boolean
        students: boolean
        subjects: boolean
        teachers: boolean
        teachingGroups: boolean
        courseToSubject: boolean
      }
      searchbarValue: {
        classGroups: SearchBarValue
        students: SearchBarValue
        subjects: SearchBarValue
        teachers: SearchBarValue
        teachingGroups: SearchBarValue
        courseToSubject: SearchBarValue
        subjectTeachers: SearchBarValue
      }
    }
  }
  existing: ImporterExistingDataOutput | null
  studentSemesters: ImporterParsingResult['studentSemesters']
  fallbacks: {
    educationTrack: EducationTrack | null
  }
  entities: {
    classGroups: EntitySlice<
      SourceClassGroupId,
      ClassGroup['id'],
      ImporterParsingResult['classGroups'][number],
      ImporterClassGroupResult
    >
    students: EntitySlice<
      SourceStudentId,
      Student['id'],
      ImporterParsingResult['students'][number],
      ImporterStudentResult
    >
    subjects: EntitySlice<
      SourceSubjectId,
      Subject['id'],
      ImporterParsingResult['subjects'][number],
      ImporterSubjectResult
    >
    courses: CourseSlice
    courseSemesters: EntitySlice<
      SourceCourseSemesterId,
      string,
      ImporterParsingResult['courseSemesters'][number],
      ImporterSubjectTeacherResult
    >
    teachingGroups: EntitySlice<
      SourceTeachingGroupId,
      TeachingGroup['id'],
      ImporterParsingResult['teachingGroups'][number],
      ImporterTeachingGroupResult
    >
    teachers: EntitySlice<
      SourceTeacherId,
      Teacher['id'],
      ImporterParsingResult['teachers'][number],
      ImporterTeacherResult
    >
  }
  indices: {
    teacherToSubjectIds: Record<SourceTeacherId, SourceSubjectId[]>
  }
}

const META_DEFAULTS: ImporterState['meta'] = {
  currentStep: 0,
  settings: {
    searchbarValue: {
      classGroups: { searchTerm: '', type: 'searchTerm' },
      courseToSubject: { searchTerm: '', type: 'searchTerm' },
      students: { searchTerm: '', type: 'searchTerm' },
      subjects: { searchTerm: '', type: 'searchTerm' },
      subjectTeachers: { searchTerm: '', type: 'searchTerm' },
      teachers: { searchTerm: '', type: 'searchTerm' },
      teachingGroups: { searchTerm: '', type: 'searchTerm' },
    },
    showMatched: {
      classGroups: true,
      courseToSubject: true,
      students: true,
      subjects: true,
      teachers: true,
      teachingGroups: true,
    },
  },
  totalSteps: 0,
  uploadStep: 'idle',
}

export interface ImporterActions {
  getClassGroups: () => ImporterClassGroupResult[]
  getStudents: () => ImporterStudentResult[]
  getSubjects: () => ImporterSubjectResult[]
  getSubjectItems: () => ImporterSubjectItemResult[]
  getTeachers: () => ImporterTeacherResult[]
  getUnboundTeachingGroups: () => UnboundTeachingGroup[]
  getTeachingGroups: () => ImporterTeachingGroupResult[]
  getSubjectTeachers: () => ImporterSubjectTeacherResult[]
  getCourses: () => ImporterCourseResult[]

  // a look into future
  getEffectiveClassGroups: () => ImporterClassGroupResult[]
  getEffectiveTeachingGroups: () => ImporterTeachingGroupResult[]
  getEffectiveTeachers: () => ImporterTeacherResult[]

  getImportDataFromStore: () => ImportDataInput
  set: (
    fn: (
      s: ImporterState & ImporterActions
    ) =>
      | (ImporterState & ImporterActions)
      | Partial<ImporterState & ImporterActions>
  ) => void
}

export const createImporterStore = ({ name }: { name: string }) =>
  create<ImporterState & ImporterActions>()(
    subscribeWithSelector(
      persist(
        (set, get) => ({
          entities: {
            classGroups: createSlice(),
            courseSemesters: createSlice(),
            courses: {
              mapping: new Map(),
              raw: new Map(),
            },
            students: createSlice(),
            subjects: createSlice(),
            teachers: createSlice(),
            teachingGroups: createSlice(),
          },
          existing: null,
          fallbacks: {
            educationTrack: null,
          },
          getClassGroups: () => {
            const state = get()
            const teachers = state.getTeachers()
            const teacherMap = new Map(
              teachers
                .filter(
                  (t) => (t.targetId && t.includeInImport) || t.includeInExport
                )
                .map((t) => [t.sourceId, t])
            )

            const resultMap = new Map<string, ImporterClassGroupResult>()

            Array.from(state.entities.classGroups.raw.values()).forEach(
              (rawClassGroup) => {
                const mapped = state.entities.classGroups.mapping.get(
                  rawClassGroup.id
                )

                const targetId = mapped?.targetId
                  ? (mapped.targetId as ClassGroup['id'])
                  : null
                const overrides = mapped?.overrides

                const mappedClassTeacherIds =
                  rawClassGroup.classTeacherIds.flatMap((tid) => {
                    const t = teacherMap.get(tid)
                    return t?.includeInImport === true ? [t.id] : []
                  }) as Teacher['id'][]

                const includeInExport =
                  state.entities.classGroups.includeInExport &&
                  (mapped?.includeInExport ?? true)

                const includeInImport = mapped?.includeInImport ?? true

                const resultId =
                  targetId || (rawClassGroup.generatedId as ClassGroup['id'])

                const schoolYearId = state.existing?.schoolYearId

                if (schoolYearId === undefined) {
                  throw new Error(
                    'SchoolYearId is undefined in ImporterState.base'
                  )
                }

                if (
                  !inRange(
                    rawClassGroup.gradeLevel,
                    state.existing?.minGradeLevel || 0,
                    (state.existing?.maxGradeLevel || 0) + 1
                  )
                ) {
                  return // skip class groups outside of min/max grade level
                }

                resultMap.set(rawClassGroup.id, {
                  classTeacherIds: mappedClassTeacherIds,
                  gradeLevel: rawClassGroup.gradeLevel,
                  id: resultId,
                  includeInExport,
                  includeInImport,
                  index: rawClassGroup.index,
                  schoolYearId: rawClassGroup.schoolYearId,
                  sourceId: rawClassGroup.id,
                  targetId,
                  ...overrides,
                })
              }
            )

            return Array.from(resultMap.values())
          },
          getCourses: () => {
            const state = get()

            const subjects = state.getSubjects()
            const subjectMap = new Map(
              subjects
                .filter(
                  (sn) =>
                    (sn.targetId && sn.includeInImport) || sn.includeInExport
                )
                .map((sn) => [sn.sourceId, sn])
            )

            const existingSubjectItemMap = new Map(
              state.existing?.subjectItems.map((s) => [s.id, s])
            )

            const classGroups = state.getClassGroups()

            const classGroupMap = new Map(
              classGroups
                .filter(
                  (cg) =>
                    (cg.targetId && cg.includeInImport) || cg.includeInExport
                )
                .map((cg) => [cg.sourceId, cg])
            )

            const unboundTeachingGroups = state.getUnboundTeachingGroups()

            const teachingGroupMap = new Map(
              unboundTeachingGroups
                .filter((cg) => cg.includeInImport)
                .map((cg) => [cg.sourceId, cg])
            )

            const excludededGradeLevels = unique(
              classGroups.map((cg) => cg.gradeLevel)
            ).filter((gl) => {
              const isCompletelyExcluded = classGroups
                .filter((c) => c.gradeLevel === gl)
                .every((c) => c.includeInImport === false)
              return isCompletelyExcluded
            })

            const resultMap = new Map<string, ImporterCourseResult>()

            Array.from(state.entities.courses.raw.values()).forEach(
              (rawCourse) => {
                const mappedCourse = state.entities.courses.mapping.get(
                  rawCourse.id
                )

                const existingSubjectItem = existingSubjectItemMap.get(
                  mappedCourse?.subjectItemTargetId || ('' as SubjectItemId)
                )

                const subject = subjectMap.get(rawCourse.subjectId)

                if (!subject?.targetId) {
                  return
                }

                if (
                  rawCourse.gradeLevel !== null &&
                  !inRange(
                    rawCourse.gradeLevel,
                    state.existing?.minGradeLevel || 0,
                    (state.existing?.maxGradeLevel || 0) + 1
                  )
                ) {
                  return // skip courses outside of min/max grade level
                }

                if (rawCourse.groupingMode === 'class') {
                  const classGroup = classGroupMap.get(
                    rawCourse.classGroupId || ('' as SourceClassGroupId)
                  )
                  if (!classGroup) {
                    return
                  }
                }

                if (
                  rawCourse.gradeLevel !== null &&
                  rawCourse.groupingMode === 'group' &&
                  excludededGradeLevels.includes(rawCourse.gradeLevel) === true
                ) {
                  return
                }

                const classGroupId = rawCourse.classGroupId
                  ? (classGroupMap.get(rawCourse.classGroupId)
                    ?.id as ClassGroup['id']) || null
                  : null

                const teachingGroupId = rawCourse.teachingGroupId
                  ? (teachingGroupMap.get(rawCourse.teachingGroupId)
                    ?.id as TeachingGroup['id']) || null
                  : null

                const includeInImport = mappedCourse?.includeInImport ?? true

                const resultId = rawCourse.id

                resultMap.set(rawCourse.id, {
                  classGroupId,
                  gradeLevel: rawCourse.gradeLevel,
                  groupingMode: rawCourse.groupingMode,
                  id: resultId,
                  includeInImport,
                  sourceId: rawCourse.id,
                  subjectId: subject.targetId,
                  targetSubjectItemId: existingSubjectItem?.id || null,
                  teachingGroupId,
                })
              }
            )

            return Array.from(resultMap.values())
          },

          getEffectiveClassGroups: () => {
            const state = get()

            const existingClassGroups = state.existing?.classGroups || []
            const existingClassGroupMap = new Map(
              existingClassGroups.map((cg) => [cg.id, cg])
            )
            const classGroups = state.getClassGroups()

            classGroups.forEach((classGroup) => {
              if (
                classGroup.includeInImport &&
                classGroup.includeInExport &&
                classGroup.targetId
              ) {
                existingClassGroupMap.delete(classGroup.targetId)
              }
            })

            const untouchedClassGroups = Array.from(
              existingClassGroupMap.values()
            ).map(
              (cg) =>
                ({
                  classTeacherIds: [],
                  gradeLevel: cg.gradeLevel,
                  id: cg.id,
                  includeInExport: true,
                  includeInImport: true,
                  index: cg.index,
                  schoolYearId: cg.schoolYearId,
                  sourceId: cg.id as unknown as SourceClassGroupId,
                  targetId: cg.id,
                }) satisfies ImporterClassGroupResult
            )

            return classGroups
              .filter((cg) => cg.includeInImport && cg.includeInExport)
              .concat(untouchedClassGroups)
          },

          getEffectiveTeachers: () => {
            const state = get()

            const existingTeachers = state.existing?.teachers || []
            const existingTeacherMap = new Map(
              existingTeachers.map((t) => [t.id, t])
            )

            const teachers = state.getTeachers()

            teachers.forEach((teacher) => {
              existingTeacherMap.delete(
                teacher.targetId || ('' as Teacher['id'])
              )
            })

            const untouchedTeachers = Array.from(
              existingTeacherMap.values()
            ).map(
              (t) =>
                ({
                  _originalSubjectIds: [],
                  academicTitle: '',
                  alias: t.alias,
                  firstName: t.firstName,
                  id: t.id,
                  includeInExport: true,
                  includeInImport: true,
                  lastName: t.lastName,
                  salutation: 'mr' as Saluation,
                  sourceId: t.id as unknown as SourceTeacherId,
                  subjectIds: [],
                  targetId: t.id,
                }) satisfies ImporterTeacherResult
            )

            return teachers
              .filter((t) => t.includeInExport === true)
              .concat(untouchedTeachers)
          },

          getEffectiveTeachingGroups: () => {
            const state = get()

            const existingTeachingGroups = state.existing?.teachingGroups || []
            const existingTeachingGroupMap = new Map(
              existingTeachingGroups.map((cg) => [cg.id, cg])
            )

            const teachingGroups = state.getTeachingGroups()

            teachingGroups.forEach((classGroup) => {
              existingTeachingGroupMap.delete(
                classGroup.targetId || ('' as TeachingGroup['id'])
              )
            })

            const untouchedTeachingGroups = Array.from(
              existingTeachingGroupMap.values()
            ).map(
              (cg) =>
                ({
                  gradeLevels: cg.gradeLevels,
                  id: cg.id,
                  includeInExport: true,
                  includeInImport: true,
                  index: cg.index,
                  sourceDisplayName: cg.displayName,
                  sourceId: cg.id as unknown as SourceTeachingGroupId,
                  students: (state.existing?.studentSubjectSemesters || [])
                    .filter(
                      (assignment) => assignment.teachingGroupId === cg.id
                    )
                    .map(({ semesterId, studentId }) => ({
                      semesterId,
                      studentId,
                    })),
                  subjectId: cg.subjectId,
                  subjectItemId: '' as SubjectItemId, // cannot be determined here
                  targetId: cg.id,
                }) satisfies ImporterTeachingGroupResult
            )

            return teachingGroups
              .filter((cg) => cg.includeInExport === true)
              .concat(untouchedTeachingGroups)
          },

          getImportDataFromStore: () => {
            const state = get()
            const schoolYearId: SchoolYearId | undefined =
              state.existing?.schoolYearId

            if (schoolYearId === undefined) {
              throw new Error(
                'School Year ID is not set in the importer store.'
              )
            }

            const teachers: ImportDataInput['teachers'] =
              state.entities.teachers.includeInExport === false
                ? []
                : state
                  .getTeachers()
                  .filter((t) => t.includeInImport && t.includeInExport)
                  .map((t) => ({
                    academicTitle: t.academicTitle,
                    alias: t.alias,
                    firstName: t.firstName,
                    id: t.id,
                    lastName: t.lastName,
                    salutation: t.salutation,
                    subjectIds: t.subjectIds,
                  }))

            const classGroups: ImportDataInput['classGroups'] =
              state.entities.classGroups.includeInExport === false
                ? []
                : state
                  .getClassGroups()
                  .filter((t) => t.includeInImport && t.includeInExport)
                  .map((t) => ({
                    gradeLevel: t.gradeLevel,
                    id: t.id,
                    index: t.index,
                    schoolYearId: t.schoolYearId,
                  }))

            const teachingGroupsResult = state.getTeachingGroups()

            const teachingGroups: ImportDataInput['teachingGroups'] =
              state.entities.teachingGroups.includeInExport === false
                ? []
                : teachingGroupsResult
                  .filter((t) => t.includeInImport && t.includeInExport)
                  .map(
                    (t) =>
                      ({
                        gradeLevels: t.gradeLevels,
                        id: t.id,
                        index: t.index,
                        subjectId: t.subjectId,
                      }) satisfies ImportDataInput['teachingGroups'][number]
                  )

            const studentSubjectSemesters: ImportDataInput['studentSubjectSemesters'] =
              teachingGroupsResult
                .filter(
                  (group) => group.includeInImport && group.includeInExport
                )
                .flatMap((group) =>
                  group.students.map(({ semesterId, studentId }) => ({
                    semesterId,
                    studentId,
                    subjectId: group.subjectId,
                    teachingGroupId: group.id,
                  }))
                )

            const studentResults =
              state.entities.students.includeInExport === false
                ? []
                : state
                  .getStudents()
                  .filter((t) => t.includeInImport && t.includeInExport)

            const students: ImportDataInput['students'] = studentResults.map(
              ({
                birthDate,
                firstName,
                id,
                lastName,
                birthPlace,
                nationality,
                birthCountry,
              }) => ({
                birthCountry,
                birthDate,
                birthPlace,
                firstName,
                id,
                lastName,
                nationality,
              })
            )
            const studentSemesters: ImportDataInput['studentSemesters'] =
              studentResults.flatMap((student) =>
                student.semesters.map((semester) => ({
                  ...semester,
                  studentId: student.id,
                }))
              )
            const teacherClassGroupAssignments: ImportDataInput['teacherClassGroupAssignments'] =
              state
                .getClassGroups()
                .filter(
                  (group) => group.includeInImport && group.includeInExport
                )
                .flatMap((group) =>
                  group.classTeacherIds.flatMap((teacherId) =>
                    (state.existing?.semesters || []).map(
                      ({ id: semesterId }) => ({
                        classGroupId: group.id,
                        semesterId,
                        teacherId,
                      })
                    )
                  )
                )

            const teacherSubjectAssignments: ImportDataInput['teacherSubjectAssignments'] =
              state.entities.courseSemesters.includeInExport === false
                ? []
                : state
                  .getSubjectTeachers()
                  .filter((t) => t.includeInImport && t.includeInExport)
                  .map((t) => ({
                    classGroupId: t.classGroupId,
                    id: t.id,
                    semesterId: t.semesterId,
                    subjectId: t.subjectId,
                    teacherId: t.teacherId,
                    teachingGroupId: t.teachingGroupId,
                  }))

            const result: ImportDataInput = {
              classGroups,
              schoolYearId,
              studentSemesters,
              studentSubjectSemesters,
              students,
              teacherClassGroupAssignments,
              teacherSubjectAssignments,
              teachers,
              teachingGroups,
            }

            return result
          },
          getStudents: () => {
            const state = get()
            const classGroups = state.getClassGroups()

            const classGroupMap = new Map(
              classGroups
                .filter(
                  (c) => c.includeInImport && (c.targetId || c.includeInExport)
                )
                .map((c) => [c.sourceId, c])
            )

            const resultMap = new Map<string, ImporterStudentResult>()

            Array.from(state.entities.students.raw.values()).forEach(
              (rawStudent) => {
                const mappedStudent = state.entities.students.mapping.get(
                  rawStudent.id
                )

                const includeInExport =
                  state.entities.students.includeInExport &&
                  (mappedStudent?.includeInExport ?? true)
                const includeInImport = mappedStudent?.includeInImport ?? true

                const targetId = mappedStudent?.targetId
                  ? (mappedStudent.targetId as Student['id'])
                  : null

                const resultId =
                  targetId || (rawStudent.generatedId as Student['id'])

                const rawStudentSemesters = state.studentSemesters.filter(
                  (semester) => semester.studentId === rawStudent.id
                )

                // const knownGroups = rawStudentSemesters.flatMap((semester) => {
                //   const group = semester.classGroupId
                //     ? state.entities.classGroups.raw.get(semester.classGroupId)
                //     : undefined
                //   return group ? [group] : []
                // })

                // if (
                //   knownGroups.length > 0 &&
                //   knownGroups.every(
                //     (group) =>
                //       !inRange(
                //         group.gradeLevel,
                //         state.existing?.minGradeLevel ?? 0,
                //         (state.existing?.maxGradeLevel ?? 0) + 1
                //       )
                //   )
                // ) {
                //   return
                // }

                const semesters = rawStudentSemesters.map((studentSem) => {
                  const existingSemester =
                    state.existing?.studentSemesters.find(
                      (existing) =>
                        existing.studentId === targetId &&
                        existing.semesterId === studentSem.semesterId
                    )

                  const educationTrack =
                    studentSem.educationTrack ??
                    existingSemester?.educationTrack ??
                    state.fallbacks.educationTrack

                  if (!educationTrack) {
                    throw new Error(
                      'Education track fallback is not set in the importer store.'
                    )
                  }

                  return {
                    classGroupId: studentSem.classGroupId
                      ? (classGroupMap.get(studentSem.classGroupId)?.id ?? null)
                      : null,
                    educationTrack,
                    semesterId: studentSem.semesterId,
                  }
                })

                resultMap.set(rawStudent.id, {
                  birthCountry: rawStudent.birthCountry,
                  birthDate: rawStudent.birthDate,
                  birthPlace: rawStudent.birthPlace,
                  curriculumConfig: [],
                  firstName: rawStudent.firstName,
                  id: resultId,
                  includeInExport,
                  includeInImport,
                  lastName: rawStudent.lastName,
                  nationality: rawStudent.nationality,
                  semesters,
                  sourceId: rawStudent.id,
                  targetId,
                  ...mappedStudent?.overrides,
                })
              }
            )

            return Array.from(resultMap.values())
          },
          getSubjectItems: () => {
            const state = get()
            const subjects = state.getSubjects()
            const subjectMap = new Map(
              subjects
                .filter(
                  (sn) =>
                    (sn.targetId && sn.includeInImport) || sn.includeInExport
                )
                .map((sn) => [sn.sourceId, sn])
            )

            const existingSubjectItems = state.existing?.subjectItems || []

            const existingSubjectItemMap = new Map(
              existingSubjectItems.map((c) => [c.id, c])
            )

            const resultMap = new Map<string, ImporterSubjectItemResult>()

            Array.from(state.entities.courses.raw.values()).forEach(
              (rawCourse) => {
                const subject = subjectMap.get(rawCourse.subjectId)

                if (
                  rawCourse.gradeLevel !== null &&
                  !inRange(
                    rawCourse.gradeLevel,
                    state.existing?.minGradeLevel || 0,
                    (state.existing?.maxGradeLevel || 0) + 1
                  )
                ) {
                  return // skip subject items outside of min/max grade level
                }

                if (!subject?.targetId || !subject.includeInImport) {
                  return
                }

                const mappedCourse = state.entities.courses.mapping.get(
                  rawCourse.id
                )

                const existingSubjectItem = existingSubjectItemMap.get(
                  mappedCourse?.subjectItemTargetId || ('' as SubjectItemId)
                )

                if (!existingSubjectItem) {
                  return
                }

                const currentSubjectResult = resultMap.get(
                  existingSubjectItem.id
                )

                const includeInImportDefault =
                  currentSubjectResult?.includeInImport ?? true
                const includeInImport =
                  mappedCourse?.includeInImport ?? includeInImportDefault

                resultMap.set(existingSubjectItem.id, {
                  id: existingSubjectItem.id,
                  includeInImport,
                  sourceId: existingSubjectItem.id,
                  subjectId: existingSubjectItem.subject.id,
                })
              }
            )

            return Array.from(resultMap.values())
          },
          // === Getters ===
          getSubjects: () => {
            const state = get()

            const resultMap = new Map<string, ImporterSubjectResult>()

            Array.from(state.entities.subjects.raw.values()).forEach(
              (rawSubject) => {
                const mapped = state.entities.subjects.mapping.get(
                  rawSubject.id
                )

                const includeInExport =
                  state.entities.subjects.includeInExport &&
                  (mapped?.includeInImport ?? true)

                const resultId = mapped?.targetId || rawSubject.generatedId

                resultMap.set(rawSubject.id, {
                  displayName: rawSubject.displayName,
                  id: resultId,
                  includeInExport,
                  includeInImport: mapped?.includeInImport ?? true,
                  sourceId: rawSubject.id,
                  targetId: mapped?.targetId || null,
                })
              }
            )

            return Array.from(resultMap.values())
          },
          getSubjectTeachers: () => {
            const state = get()

            const courses = state.getCourses()
            const courseMap = new Map(
              courses
                .filter((s) => s.targetSubjectItemId && s.includeInImport)
                .map((s) => [s.sourceId, s])
            )

            const subjectItems = state.getSubjectItems()
            const subjectItemMap = new Map(
              subjectItems
                .filter((s) => s.includeInImport)
                .map((s) => [s.id, s])
            )

            const teachers = state.getTeachers()
            const teacherMap = new Map(
              teachers
                .filter(
                  (t) => (t.targetId && t.includeInImport) || t.includeInExport
                )
                .map((t) => [t.sourceId, t])
            )

            const classGroups = state.getClassGroups()
            const classGroupMap = new Map(
              classGroups
                .filter(
                  (cg) =>
                    (cg.targetId && cg.includeInImport) || cg.includeInExport
                )
                .map((c) => [c.sourceId, c])
            )

            const teachingGroups = state.getTeachingGroups()
            const teachingGroupMap = new Map(
              teachingGroups
                .filter(
                  (tg) =>
                    (tg.targetId && tg.includeInImport) || tg.includeInExport
                )
                .map((tg) => [tg.sourceId, tg])
            )

            const existingAssignmentIds = new Set(
              (state.existing?.teacherSubjectAssignments || []).map((a) => a.id)
            )

            const resultMap = new Map<
              ImporterSubjectTeacherResult['id'],
              ImporterSubjectTeacherResult
            >()

            Array.from(state.entities.courseSemesters.raw.values()).forEach(
              (rawSubjectTeacher) => {
                const mappedCourse = courseMap.get(rawSubjectTeacher.courseId)

                if (
                  !mappedCourse?.targetSubjectItemId ||
                  !mappedCourse.includeInImport
                ) {
                  return
                }

                const mappedClassGroup = classGroupMap.get(
                  rawSubjectTeacher.classGroupId || ('' as SourceClassGroupId)
                )

                const mappedClassGroupId = rawSubjectTeacher.classGroupId
                  ? mappedClassGroup?.id || null
                  : null

                const mappedTeachingGroup = teachingGroupMap.get(
                  rawSubjectTeacher.teachingGroupId ||
                  ('' as SourceTeachingGroupId)
                )

                const mappedTeachingGroupId = rawSubjectTeacher.teachingGroupId
                  ? mappedTeachingGroup?.id || null
                  : null

                if (
                  mappedCourse.groupingMode === 'class' &&
                  mappedClassGroupId === null
                ) {
                  return
                }

                if (
                  mappedCourse.groupingMode === 'group' &&
                  mappedTeachingGroupId === null
                ) {
                  return
                }

                const subjectItem = subjectItemMap.get(
                  mappedCourse.targetSubjectItemId
                )

                if (!subjectItem) {
                  return
                }

                const includeInImport = true
                const mappedAssignment =
                  state.entities.courseSemesters.mapping.get(
                    rawSubjectTeacher.id
                  )
                const includeInExport =
                  state.entities.courseSemesters.includeInExport &&
                  (mappedAssignment?.includeInExport ?? true)

                const mappedTeacher = teacherMap.get(
                  rawSubjectTeacher.teacherId
                )

                if (!mappedTeacher) {
                  console.warn(
                    'Skipping subject teacher with unmapped teacher',
                    rawSubjectTeacher.teacherId
                  )
                  return
                }

                const groupId =
                  mappedCourse.groupingMode === 'class'
                    ? mappedClassGroupId
                    : mappedTeachingGroupId

                if (!groupId) {
                  console.warn(
                    'Skipping subject teacher with missing group id',
                    rawSubjectTeacher.id
                  )
                  return
                }

                const teacherSubjectAssignmentId =
                  createTeacherSubjectAssignmentId({
                    groupId,
                    semesterId: rawSubjectTeacher.semesterId,
                    subjectId: subjectItem.subjectId,
                    teacherId: mappedTeacher.id,
                    type:
                      mappedCourse.groupingMode === 'class'
                        ? 'classGroup'
                        : 'teachingGroup',
                  })

                resultMap.set(teacherSubjectAssignmentId, {
                  classGroupId: mappedClassGroupId,
                  id: teacherSubjectAssignmentId,
                  includeInExport,
                  includeInImport,
                  semesterId: rawSubjectTeacher.semesterId,
                  sourceId: rawSubjectTeacher.id,
                  subjectId: subjectItem.subjectId,
                  subjectItemId: mappedCourse.targetSubjectItemId,
                  targetId: existingAssignmentIds.has(
                    teacherSubjectAssignmentId
                  )
                    ? teacherSubjectAssignmentId
                    : null,
                  teacherId: mappedTeacher.id,
                  teachingGroupId: mappedTeachingGroupId,
                })
              }
            )

            return Array.from(resultMap.values())
          },
          getTeachers: () => {
            const state = get()

            const subjects = state.getSubjects()
            const subjectMap = new Map(
              subjects
                .filter(
                  (sn) =>
                    (sn.targetId && sn.includeInImport) || sn.includeInExport
                )
                .map((sn) => [sn.sourceId, sn])
            )

            const resultMap = new Map<string, ImporterTeacherResult>()

            Array.from(state.entities.teachers.raw.values()).forEach(
              (rawTeacher) => {
                const mappedTeacher = state.entities.teachers.mapping.get(
                  rawTeacher.id
                )

                const rawSubjectIds =
                  state.indices.teacherToSubjectIds[rawTeacher.id] || []

                const mappedSubjectIds = unique(
                  rawSubjectIds.flatMap((rid) => {
                    const mid = subjectMap.get(rid)
                    return mid?.targetId ? [mid.targetId] : []
                  })
                ) as Subject['id'][]

                const includeInExport =
                  state.entities.teachers.includeInExport &&
                  (mappedTeacher?.includeInImport ?? true)

                const targetId = mappedTeacher?.targetId
                  ? (mappedTeacher.targetId as Teacher['id'])
                  : null

                const resultId =
                  targetId || (rawTeacher.generatedId as Teacher['id'])

                resultMap.set(rawTeacher.id, {
                  _originalSubjectIds: [...mappedSubjectIds],
                  academicTitle: rawTeacher.academicTitle,
                  alias: rawTeacher.alias,
                  firstName: rawTeacher.firstName,
                  id: resultId,
                  includeInExport,
                  includeInImport: mappedTeacher?.includeInImport ?? true,
                  lastName: rawTeacher.lastName,
                  salutation: rawTeacher.salutation,
                  sourceId: rawTeacher.id,
                  subjectIds: mappedSubjectIds,
                  targetId,
                  ...mappedTeacher?.overrides,
                })
              }
            )

            return Array.from(resultMap.values())
          },
          getTeachingGroups: () => {
            const state = get()

            const subjectItems = state.getSubjectItems()

            const subjectItemMap = new Map(
              subjectItems
                .filter((s) => s.includeInImport)
                .map((s) => [s.id, s])
            )

            const courses = state.getCourses()

            const courseByTeachingGroupId = new Map<
              TeachingGroup['id'],
              ImporterCourseResult[]
            >()

            courses.forEach((course) => {
              if (course.groupingMode === 'group' && course.teachingGroupId) {
                courseByTeachingGroupId
                  .getOrInsert(course.teachingGroupId, [])
                  ?.push(course)
              }
            })

            const unboundTeachingGroups = state.getUnboundTeachingGroups()

            const teachingGroupMap = new Map<
              ImporterTeachingGroupResult['id'],
              ImporterTeachingGroupResult
            >()

            unboundTeachingGroups.forEach((unboundTeachingGroup) => {
              const coursesOfTeachingGroup =
                courseByTeachingGroupId.get(unboundTeachingGroup.id) || []

              coursesOfTeachingGroup?.forEach((course) => {
                if (!course?.targetSubjectItemId || !course.includeInImport) {
                  return
                }

                const filteredGradeLevels =
                  unboundTeachingGroup.gradeLevels.filter((gl) =>
                    inRange(
                      gl,
                      state.existing?.minGradeLevel || 0,
                      (state.existing?.maxGradeLevel || 0) + 1
                    )
                  )

                if (filteredGradeLevels.length === 0) {
                  return
                }

                const subjectItem = subjectItemMap.get(
                  course.targetSubjectItemId
                )

                if (!subjectItem) {
                  return
                }

                teachingGroupMap.set(unboundTeachingGroup.id, {
                  ...unboundTeachingGroup,
                  subjectId: subjectItem.subjectId,
                  subjectItemId: subjectItem.id,
                })
              })
            })

            const res = normalizeTeachingGroupIndexes(
              Array.from(teachingGroupMap.values())
            )

            return res
          },
          getUnboundTeachingGroups: () => {
            const state = get()

            const students = state.getStudents()
            const studentMap = new Map(
              students
                .filter(
                  (s) => (s.targetId && s.includeInImport) || s.includeInExport
                )
                .map((s) => [s.sourceId, s])
            )

            const resultMap = new Map<string, UnboundTeachingGroup>()

            Array.from(state.entities.teachingGroups.raw.values()).forEach(
              (rawTeachingGroup) => {
                const studentsPerSemester = rawTeachingGroup.students.some(
                  (ts) => !!ts.semesterId
                )
                  ? rawTeachingGroup.students.filter((t) => !!t.semesterId)
                  : state.existing?.semesters.flatMap((semester) =>
                    rawTeachingGroup.students.map((t) => ({
                      semesterId: semester.id,
                      studentId: t.studentId,
                    }))
                  ) || []

                const mappedStudentsPerSemester = studentsPerSemester.flatMap(
                  ({ semesterId, studentId }) => {
                    if (!semesterId) {
                      return []
                    }
                    const s = studentMap.get(studentId)
                    return s?.includeInImport
                      ? [
                        {
                          semesterId: semesterId as Semester['id'],
                          studentId: s.id,
                        },
                      ]
                      : []
                  }
                )

                const mapped = state.entities.teachingGroups.mapping.get(
                  rawTeachingGroup.id
                )

                const includeInImport = mapped?.includeInImport ?? true
                const includeInExport =
                  state.entities.teachingGroups.includeInExport &&
                  (mapped?.includeInExport ?? true)

                const targetId = mapped?.targetId
                  ? (mapped.targetId as TeachingGroup['id'])
                  : null

                const resultId =
                  targetId ||
                  (rawTeachingGroup.generatedId as TeachingGroup['id'])

                resultMap.set(rawTeachingGroup.id, {
                  gradeLevels: rawTeachingGroup.gradeLevels,
                  id: resultId,
                  includeInExport,
                  includeInImport,
                  index: rawTeachingGroup.index,
                  sourceDisplayName: rawTeachingGroup.displayName,
                  sourceId: rawTeachingGroup.id,
                  students: mappedStudentsPerSemester,
                  targetId,
                  ...mapped?.overrides,
                } satisfies UnboundTeachingGroup)
              }
            )

            return Array.from(resultMap.values())
          },
          indices: {
            teacherToSubjectIds: {},
          },
          meta: rfdc(META_DEFAULTS),
          set: (fn) => set(produce(fn)),
          studentSemesters: [],
        }),
        {
          name: `import-storage-v3.${name}`,
          storage: {
            getItem: (name) => {
              const item = sessionStorage.getItem(name)
              return item ? JSONwithMapSet.parse(item) : null
            },
            removeItem: (name) => {
              sessionStorage.removeItem(name)
            },
            setItem: (name, value) => {
              sessionStorage.setItem(name, JSONwithMapSet.stringify(value))
            },
          },
        }
      )
    )
  )

export const [ImporterStoreProvider, useImporterStore, useRawImporterStore] =
  createStoreContext('importer', createImporterStore)

export const useSetImporterData = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    async (input: {
      importData: ImporterParsingOutput
      schoolYearId: SchoolYearId
      fallbacks: {
        educationTrack: EducationTrack
      }
    }) => {
      const { importData, schoolYearId, fallbacks } = input
      const existingData = await trpc.importer.baseData.query(schoolYearId)
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          draft.existing = existingData
          draft.studentSemesters = importData.studentSemesters
          draft.fallbacks.educationTrack = fallbacks.educationTrack
          importData.classGroups.forEach((d) => {
            draft.entities.classGroups.raw.set(d.id, {
              ...d,
              generatedId: createNanoId<ClassGroup['id']>(),
            })
          })
          importData.students.forEach((d) => {
            draft.entities.students.raw.set(d.id, {
              ...d,
              generatedId: createNanoId<Student['id']>(),
            })
          })
          importData.subjects.forEach((d) => {
            draft.entities.subjects.raw.set(d.id, {
              ...d,
              generatedId: createNanoId<Subject['id']>(),
            })
          })
          importData.teachers.forEach((d) => {
            draft.entities.teachers.raw.set(d.id, {
              ...d,
              generatedId: createNanoId<Teacher['id']>(),
            })
          })
          importData.teachingGroups.forEach((d) => {
            draft.entities.teachingGroups.raw.set(d.id, {
              ...d,
              generatedId: createNanoId<TeachingGroup['id']>(),
            })
          })
          importData.courses.forEach((d) => {
            draft.entities.courses.raw.set(d.id, d)
          })
          importData.courseSemesters.forEach((d) => {
            draft.entities.courseSemesters.raw.set(d.id, {
              ...d,
              generatedId: createNanoId(),
            })
          })

          // Build indices once (precompilation of dependent derivations)
          const teacherToSubjectIds: Record<
            SourceTeacherId,
            Set<SourceSubjectId>
          > = {}
          const subjectIdToTeacherIds: Record<
            SourceCourseId,
            Set<SourceTeacherId>
          > = {}
          const subjectIdToSubjectId: Record<SourceCourseId, SourceSubjectId> =
            {}
          importData.courses.forEach((subj) => {
            if (subj.subjectId) {
              subjectIdToSubjectId[subj.id] = subj.subjectId
            }
          })

          importData.courseSemesters.forEach((st) => {
            const subjNameId = subjectIdToSubjectId[st.courseId]

            subjectIdToTeacherIds[st.courseId] =
              subjectIdToTeacherIds[st.courseId] || new Set()
            subjectIdToTeacherIds[st.courseId].add(st.teacherId)

            if (subjNameId) {
              teacherToSubjectIds[st.teacherId] =
                teacherToSubjectIds[st.teacherId] || new Set()
              teacherToSubjectIds[st.teacherId].add(subjNameId)
            }
          })

          draft.indices.teacherToSubjectIds = Object.fromEntries(
            Object.entries(teacherToSubjectIds).map(([k, v]) => [k, [...v]])
          )

          draft.meta.uploadStep = 'done'
        })
      )
    },
    [rawStore]
  )
}

export const useResetImporterStore = () => {
  const rawStore = useRawImporterStore()
  return useCallback(() => {
    rawStore.setState({
      entities: {
        classGroups: createSlice(),
        courseSemesters: createSlice(),
        courses: {
          mapping: new Map(),
          raw: new Map(),
        },
        students: createSlice(),
        subjects: createSlice(),
        teachers: createSlice(),
        teachingGroups: createSlice(),
      },
      existing: null,
      fallbacks: {
        educationTrack: null,
      },
      indices: {
        teacherToSubjectIds: {},
      },
      meta: rfdc(META_DEFAULTS),
      studentSemesters: [],
    })
  }, [rawStore])
}

export const useUpdateUploadState = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    (state: ImporterState['meta']['uploadStep']) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          draft.meta.uploadStep = state
        })
      )
    },
    [rawStore]
  )
}

export const useUpdateCurrentStep = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    (step: number) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          const nextStep = draft.meta.currentStep + step
          draft.meta.currentStep = clamp(nextStep, {
            max: draft.meta.totalSteps - 1,
            min: 0,
          })
        })
      )
    },
    [rawStore]
  )
}

export const useSetMaxSteps = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    (maxSteps: number) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          draft.meta.totalSteps = maxSteps
        })
      )
    },
    [rawStore]
  )
}

// Internal helper translating UI input { targetId } -> { targetId }
const mapInput = (
  input: Partial<{ targetId: string | null; includeInImport: boolean }>
) => {
  const mapped: Partial<MappingEntry<any>> = {}

  if (Object.hasOwn(input, 'targetId')) {
    mapped.targetId = input.targetId === undefined ? null : input.targetId
  }

  if (Object.hasOwn(input, 'includeInImport')) {
    mapped.includeInImport = input.includeInImport as boolean
  }

  return mapped
}

const defaultMapping: MappingEntry<string> = {
  includeInExport: false,
  includeInImport: true,
  targetId: null,
}

type EntityKeys = Exclude<keyof ImporterState['entities'], 'courses'>

export const useUpdateEntityMapping = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    <K extends EntityKeys>({
      entityKey,
      entityId: id,
      input,
    }: {
      entityKey: K
      entityId: string
      input: Partial<{ targetId: string | null; includeInImport: boolean }>
    }) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          const entity = draft.entities[entityKey]
          const mapping = entity.mapping as Map<
            string,
            ReturnType<typeof entity.mapping.get>
          >
          const old = mapping.get(id) || defaultMapping
          mapping.set(id, { ...old, ...mapInput(input) })
        })
      )
    },
    [rawStore]
  )
}

export const useUpdateCourseToSubjectMapping = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    ({
      courseSourceId,
      input,
    }: {
      courseSourceId: SourceCourseId
      input: Partial<{
        subjectItemTargetId: SubjectItemId | null
        includeInImport: boolean
      }>
    }) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          const entity = draft.entities.courses
          const old = entity.mapping.get(courseSourceId) || {
            includeInImport: defaultMapping.includeInImport,
            subjectItemTargetId: null,
          }
          entity.mapping.set(courseSourceId, { ...old, ...input })
        })
      )
    },
    [rawStore]
  )
}

export const useIncludeEntityInExport = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    <K extends EntityKeys>(key: K, include: boolean) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          draft.entities[key].includeInExport = include
        })
      )
    },
    [rawStore]
  )
}

type EntitySliceOverride<K extends EntityKeys> =
  ImporterState['entities'][K] extends EntitySlice<any, any, any, infer O>
  ? O
  : never

export const useUpdateEntityOverrides = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    <K extends EntityKeys>({
      entityKey,
      batch,
    }: {
      entityKey: K
      batch: Array<{
        entityId: string
        overrides: Partial<EntitySliceOverride<K>>
      }>
    }) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          const entity = draft.entities[entityKey]
          const mapping = entity.mapping as Map<
            string,
            ReturnType<typeof entity.mapping.get>
          >

          batch.forEach(({ entityId, overrides }) => {
            const old = mapping.get(entityId) || { ...defaultMapping }
            mapping.set(entityId, {
              ...old,
              overrides: { ...(old.overrides || {}), ...overrides },
            } as any)
          })
        })
      )
    },
    [rawStore]
  )
}

export const useUpdateSubjectTeacherExportData = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    (
      batchInput: Array<{
        teacherSubjectAssignmentId: SourceCourseSemesterId
        data: Partial<ImporterSubjectTeacherResult>
      }>
    ) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          const entity = draft.entities.courseSemesters
          batchInput.forEach(({ teacherSubjectAssignmentId, data }) => {
            const old = entity.mapping.get(teacherSubjectAssignmentId) || {
              ...defaultMapping,
            }
            entity.mapping.set(teacherSubjectAssignmentId, {
              ...old,
              overrides: { ...(old.overrides || {}), ...data },
            })
          })
        })
      )
    },
    [rawStore]
  )
}

// === Mapper runners (adapted to new entitys) ===
export const useRunClassGroupMapper = () => {
  const rawStore = useRawImporterStore()
  return useCallback(() => {
    const store = rawStore.getState()
    if (!store.existing) {
      return
    }

    rawStore.setState(
      produce((draft: ImporterState & ImporterActions) => {
        store.getClassGroups().forEach((classGroup) => {
          const oldMapping = draft.entities.classGroups.mapping.get(
            classGroup.sourceId
          )
          if (oldMapping !== undefined || !classGroup.includeInImport) {
            return
          }

          const existing = draft.existing?.classGroups.find((g) =>
            matchClassGroup(classGroup, g)
          )

          draft.entities.classGroups.mapping.set(classGroup.sourceId, {
            includeInExport: true,
            includeInImport: true,
            targetId: existing?.id ?? null,
          })
        })
      })
    )
  }, [rawStore])
}

export const useRunStudentMapper = () => {
  const rawStore = useRawImporterStore()
  return useCallback(() => {
    const store = rawStore.getState()
    if (!store.existing) {
      return
    }

    rawStore.setState(
      produce((draft: ImporterState & ImporterActions) => {
        store.getStudents().forEach((student) => {
          const oldMapping = draft.entities.students.mapping.get(
            student.sourceId
          )
          if (oldMapping !== undefined || !student.includeInImport) {
            return
          }

          const existing = draft.existing?.students.find((base) =>
            matchStudent(student, base)
          )

          draft.entities.students.mapping.set(student.sourceId, {
            includeInExport: true,
            includeInImport: true,
            targetId: existing?.id ?? null,
          })
        })
      })
    )
  }, [rawStore])
}

export const useRunSubjectMapper = () => {
  const rawStore = useRawImporterStore()
  return useCallback(() => {
    const store = rawStore.getState()
    if (!store.existing) {
      return
    }

    rawStore.setState(
      produce((draft: ImporterState & ImporterActions) => {
        store.getSubjects().forEach((subject) => {
          const oldMapping = draft.entities.subjects.mapping.get(
            subject.sourceId
          )
          if (oldMapping !== undefined || !subject.includeInImport) {
            return
          }

          const existing = draft.existing?.subjects.find((base) =>
            matchSubject(subject, base)
          )

          draft.entities.subjects.mapping.set(subject.sourceId, {
            includeInExport: false,
            includeInImport: true,
            targetId: existing?.id ?? null,
          })
        })
      })
    )
  }, [rawStore])
}

export const useRunTeacherMapper = () => {
  const rawStore = useRawImporterStore()
  return useCallback(() => {
    const store = rawStore.getState()
    if (!store.existing) {
      return
    }

    rawStore.setState(
      produce((draft: ImporterState & ImporterActions) => {
        store.getTeachers().forEach((teacher) => {
          const oldMapping = draft.entities.teachers.mapping.get(
            teacher.sourceId
          )
          if (oldMapping !== undefined || !teacher.includeInImport) {
            return
          }

          const existing = draft.existing?.teachers.find((base) =>
            matchTeacher(teacher, base)
          )

          draft.entities.teachers.mapping.set(teacher.sourceId, {
            includeInExport: true,
            includeInImport: true,
            targetId: existing?.id ?? null,
          })
        })
      })
    )
  }, [rawStore])
}

export const useRunTeachingGroupMapper = () => {
  const rawStore = useRawImporterStore()
  return useCallback(() => {
    const store = rawStore.getState()
    if (!store.existing) {
      return
    }

    rawStore.setState(
      produce((draft: ImporterState & ImporterActions) => {
        store.getTeachingGroups().forEach((teachingGroup) => {
          const oldMapping = draft.entities.teachingGroups.mapping.get(
            teachingGroup.sourceId
          )
          if (oldMapping !== undefined || !teachingGroup.includeInImport) {
            return
          }

          const existing = draft.existing?.teachingGroups.find(
            (existingTeachingGroup) =>
              matchTeachingGroup(teachingGroup, existingTeachingGroup)
          )

          draft.entities.teachingGroups.mapping.set(teachingGroup.sourceId, {
            includeInExport: true,
            includeInImport: true,
            targetId: existing?.id ?? null,
          })
        })
      })
    )
  }, [rawStore])
}

export const useRunCourseToSubjectMapper = () => {
  const rawStore = useRawImporterStore()
  return useCallback(() => {
    const store = rawStore.getState()
    if (!store.existing) {
      return
    }

    const existingSubjectItems = store.existing.subjectItems

    rawStore.setState(
      produce((draft: ImporterState & ImporterActions) => {
        store.getCourses().forEach((course) => {
          const oldMapping = draft.entities.courses.mapping.get(course.sourceId)
          if (oldMapping !== undefined || !course.includeInImport) {
            return
          }

          const existing = existingSubjectItems.find((existingSubjectItem) =>
            matchCourseWithSubjectItem(course, existingSubjectItem)
          )

          draft.entities.courses.mapping.set(course.sourceId, {
            includeInImport: true,
            subjectItemTargetId: existing?.id ?? null,
          })
        })
      })
    )
  }, [rawStore])
}

export const useSetAllIncludeInImport = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    (entityKey: EntityKeys | 'courses', value: boolean) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          if (entityKey === 'courses') {
            draft.entities.courses.mapping.forEach((entry) => {
              entry.includeInImport = value
            })
          } else {
            draft.entities[entityKey].mapping.forEach((entry) => {
              entry.includeInImport = value
            })
          }
        })
      )
    },
    [rawStore]
  )
}

export const useSetAllIncludeInExport = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    (entityKey: EntityKeys, value: boolean) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          draft.entities[entityKey].mapping.forEach((entry) => {
            entry.overrides = {
              ...(entry.overrides || {}),
              includeInExport: value,
            } as any
          })
        })
      )
    },
    [rawStore]
  )
}

export const useSetShowMatched = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    (
      key: keyof ImporterState['meta']['settings']['showMatched'],
      value: boolean
    ) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          draft.meta.settings.showMatched[key] = value
        })
      )
    },
    [rawStore]
  )
}

export const useSetSearchbarValue = () => {
  const rawStore = useRawImporterStore()
  return useCallback(
    (
      key: keyof ImporterState['meta']['settings']['searchbarValue'],
      value: SearchBarValue
    ) => {
      rawStore.setState(
        produce((draft: ImporterState & ImporterActions) => {
          draft.meta.settings.searchbarValue[key] = value
        })
      )
    },
    [rawStore]
  )
}
