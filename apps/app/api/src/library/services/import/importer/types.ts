import {
  type Brand,
  CountryCodeSchema,
  NameSchema,
  SalutationSchema,
} from '@repo/utils'
import z from 'zod'
import { GroupingModeSchema } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import {
  type SchoolYearId,
  SchoolYearIdSchema,
} from '#api/library/entites/semester/school-year-id.js'
import {
  type Semester,
  SemesterIdSchema,
} from '#api/library/entites/semester/semester.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import type { IsoDate } from '#api/library/helper/schema.js'

export type SourceCourseId = Brand<string, 'SourceCourseId'>
export const SourceCourseIdSchema = z
  .string()
  .transform((val) => val as SourceCourseId)

export type SourceStudentId = Brand<string, 'SourceStudentId'>

export const SourceStudentIdSchema = z
  .string()
  .transform((val) => val as SourceStudentId)

export type SourceClassGroupId = Brand<string, 'SourceClassGroupId'>
export const SourceClassGroupIdSchema = z
  .string()
  .transform((val) => val as SourceClassGroupId)

export type SourceTeacherId = Brand<string, 'SourceTeacherId'>
export const SourceTeacherIdSchema = z
  .string()
  .transform((val) => val as SourceTeacherId)

export type SourceTeachingGroupId = Brand<string, 'SourceTeachingGroupId'>
export const SourceTeachingGroupIdSchema = z
  .string()
  .transform((val) => val as SourceTeachingGroupId)

export type SourceSubjectId = Brand<string, 'SourceSubjectId'>
export const SourceSubjectIdSchema = z
  .string()
  .transform((val) => val as SourceSubjectId)

export type SourceCourseSemesterId = Brand<string, 'SourceCourseSemesterId'>
export const SourceCourseSemesterIdSchema = z
  .string()
  .transform((val) => val as SourceCourseSemesterId)

export const ImporterCourseSchema = z.object({
  classGroupId: SourceClassGroupIdSchema.nullable(),
  gradeLevel: GradeLevelSchema.nullable(), // could be null for grade-level independent subjects
  groupingMode: GroupingModeSchema,
  id: SourceCourseIdSchema,
  schoolYearId: SchoolYearIdSchema,
  subjectId: SourceSubjectIdSchema,
  teachingGroupId: SourceTeachingGroupIdSchema.nullable(),
})

export type ImporterCourse = z.infer<typeof ImporterCourseSchema>

export const ImporterCourseSemesterSchema = z.object({
  classGroupId: SourceClassGroupIdSchema.nullable(),
  courseId: SourceCourseIdSchema,
  id: SourceCourseSemesterIdSchema,
  semesterId: SemesterIdSchema,
  teacherId: SourceTeacherIdSchema,
  teachingGroupId: SourceTeachingGroupIdSchema.nullable(),
})

export type ImporterCourseSemester = z.infer<
  typeof ImporterCourseSemesterSchema
>

export const ImporterTeachingGroupSchema = z.object({
  displayName: NameSchema,
  gradeLevels: GradeLevelSchema.array().min(1),
  id: SourceTeachingGroupIdSchema,
  index: z.number(),
  students: z.array(
    z.object({
      semesterId: SemesterIdSchema,
      studentId: SourceStudentIdSchema,
    })
  ),
})

export type ImporterTeachingGroup = z.infer<typeof ImporterTeachingGroupSchema>

export const ImporterClassGroupSchema = z.object({
  classTeacherIds: z.array(SourceTeacherIdSchema),
  gradeLevel: GradeLevelSchema,
  id: SourceClassGroupIdSchema,
  index: z.number(),
  schoolYearId: SchoolYearIdSchema,
})

export type ImporterClassGroup = z.infer<typeof ImporterClassGroupSchema>

export const ImporterStudentSchema = z.object({
  birthCountry: CountryCodeSchema.nullable(),
  birthDate: z.string().nullable(),
  birthPlace: z.string().nullable(),
  firstName: NameSchema,
  id: SourceStudentIdSchema,
  lastName: NameSchema,
  nationality: CountryCodeSchema.nullable(),
})

export type ImporterStudent = z.infer<typeof ImporterStudentSchema>

export const ImporterStudentSemesterSchema = z.object({
  classGroupId: SourceClassGroupIdSchema.nullable(),
  educationTrack: EducationTrackSchema.nullable(),
  semesterId: SemesterIdSchema,
  studentId: SourceStudentIdSchema,
})

export type ImporterStudentSemester = z.infer<
  typeof ImporterStudentSemesterSchema
>

export const ImporterSubjectSchema = z.object({
  displayName: NameSchema,
  id: SourceSubjectIdSchema,
})

export type ImporterSubject = z.infer<typeof ImporterSubjectSchema>

export const ImporterTeacherSchema = z.object({
  academicTitle: z.string(),
  alias: z.string().array(),
  firstName: NameSchema,
  id: SourceTeacherIdSchema,
  lastName: NameSchema,
  salutation: SalutationSchema,
})

export type ImporterTeacher = z.infer<typeof ImporterTeacherSchema>

export const ImporterParsingResultSchema = z.object({
  classGroups: ImporterClassGroupSchema.array(),
  courseSemesters: ImporterCourseSemesterSchema.array(),
  courses: ImporterCourseSchema.array(),
  studentSemesters: ImporterStudentSemesterSchema.array(),
  students: ImporterStudentSchema.array(),
  subjects: ImporterSubjectSchema.array(),
  teachers: ImporterTeacherSchema.array(),
  teachingGroups: ImporterTeachingGroupSchema.array(),
})

export type ImporterParsingResult = z.infer<typeof ImporterParsingResultSchema>

export interface ImportSchoolYear {
  id: SchoolYearId
  semesters: Array<{
    id: Semester['id']
    startsAt: IsoDate
    endsAt: IsoDate
  }>
}
