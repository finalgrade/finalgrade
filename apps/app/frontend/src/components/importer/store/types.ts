import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { GroupingMode } from '@repo/api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import type { TeacherSubjectAssignmentId } from '@repo/api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import type { SubjectItemId } from '@repo/api/library/services/import/dto/output.js'
import type {
  SourceClassGroupId,
  SourceCourseId,
  SourceCourseSemesterId,
  SourceStudentId,
  SourceSubjectId,
  SourceTeacherId,
  SourceTeachingGroupId,
} from '@repo/api/library/services/import/importer/types.js'
import type { CountryCode, Saluation } from '@repo/utils'

interface ImportResultBase<
  TargetId extends string,
  SourceId extends string = string,
> {
  id: TargetId // targetId || newly generated id, reference id, to use for foreign key relations
  sourceId: SourceId // id from the source system
  targetId: TargetId | null // null when not mapped yet
  includeInImport: boolean
  includeInExport: boolean
}

export interface ImporterSubjectResult
  extends ImportResultBase<Subject['id'], SourceSubjectId> {
  displayName: string
}

export interface ImporterSubjectItemResult {
  id: SubjectItemId
  sourceId: SubjectItemId // id from the source system
  subjectId: Subject['id']
  includeInImport: boolean
}

export interface ImporterCourseResult {
  id: string
  sourceId: SourceCourseId // id from the source system
  targetSubjectItemId: SubjectItemId | null // null when not mapped yet
  includeInImport: boolean
  subjectId: Subject['id']
  gradeLevel: GradeLevel | null
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
  groupingMode: GroupingMode
}

export interface ImporterTeacherResult
  extends ImportResultBase<Teacher['id'], SourceTeacherId> {
  firstName: string
  lastName: string
  salutation: Saluation
  alias: string[]
  academicTitle: string
  subjectIds: Subject['id'][]
  _originalSubjectIds: Subject['id'][] // subjectIds before user changes them
}

export interface ImporterStudentResult
  extends ImportResultBase<Student['id'], SourceStudentId> {
  firstName: string
  lastName: string
  birthDate: string | null
  birthPlace: string | null
  birthCountry: CountryCode | null
  nationality: CountryCode | null
  semesters: Array<{
    semesterId: Semester['id']
    classGroupId: ClassGroup['id'] | null
    educationTrack: EducationTrack
  }>
  curriculumConfig: Array<{ subjectId: Subject['id'] }>
}

export interface ImporterClassGroupResult
  extends ImportResultBase<ClassGroup['id'], SourceClassGroupId> {
  index: number
  gradeLevel: GradeLevel
  schoolYearId: SchoolYearId
  classTeacherIds: Teacher['id'][]
}

// Teaching group resolved from raw data (students mapped, overrides applied),
// but not yet bound to a subject/course. Extended by ImporterTeachingGroupResult.
export interface UnboundTeachingGroup
  extends ImportResultBase<TeachingGroup['id'], SourceTeachingGroupId> {
  gradeLevels: GradeLevel[]
  index: number
  sourceDisplayName: string
  students: Array<{
    semesterId: Semester['id']
    studentId: Student['id']
  }>
}

export interface ImporterTeachingGroupResult extends UnboundTeachingGroup {
  subjectId: Subject['id']
  subjectItemId: SubjectItemId
}

export interface ImporterSubjectTeacherResult
  extends ImportResultBase<TeacherSubjectAssignmentId, SourceCourseSemesterId> {
  subjectItemId: SubjectItemId
  subjectId: Subject['id']
  semesterId: Semester['id']
  teacherId: Teacher['id'] // references ImporterTeacherResult id
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
}
