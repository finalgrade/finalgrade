import { CountryCodeSchema, NameSchema, SalutationSchema } from '@repo/utils'
import z from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { TeacherSubjectAssignmentIdSchema } from '#api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'
import { createFormDataFileSchema } from '#api/library/helper/schema.js'

const StudentSchema = z.object({
  birthCountry: CountryCodeSchema.nullable(),
  birthDate: z.string().nullable(),
  birthPlace: z.string().nullable(),
  firstName: NameSchema.min(1),
  id: StudentIdSchema,
  lastName: NameSchema.min(1),
  nationality: CountryCodeSchema.nullable(),
})

const StudentSemesterSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  educationTrack: EducationTrackSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
})

const StudentSubjectSemesterSchema = z.object({
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
  subjectId: SubjectIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
})

const TeacherSchema = z.object({
  academicTitle: z.string(),
  alias: z.string().array(),
  firstName: NameSchema.min(1),
  id: TeacherIdSchema,
  lastName: NameSchema.min(1),
  salutation: SalutationSchema,
  subjectIds: z.array(SubjectIdSchema),
})

const TeacherSubjectAssignmentSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  id: TeacherSubjectAssignmentIdSchema,
  semesterId: SemesterIdSchema,
  subjectId: SubjectIdSchema,
  teacherId: TeacherIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
})

const TeachingGroupSchema = z.object({
  gradeLevels: GradeLevelSchema.array().min(1),
  id: TeachingGroupIdSchema,
  index: z.number(),
  subjectId: SubjectIdSchema,
})

const ClassGroupSchema = z.object({
  gradeLevel: GradeLevelSchema,
  id: ClassGroupIdSchema,
  index: z.number().int(),
  schoolYearId: SchoolYearIdSchema,
})

const TeacherClassGroupAssignmentSchema = z.object({
  classGroupId: ClassGroupIdSchema,
  semesterId: SemesterIdSchema,
  teacherId: TeacherIdSchema,
})

export const ImportDataInputSchema = z.object({
  classGroups: ClassGroupSchema.array(),
  schoolYearId: SchoolYearIdSchema,
  studentSemesters: StudentSemesterSchema.array(),
  studentSubjectSemesters: StudentSubjectSemesterSchema.array(),
  students: StudentSchema.array(),
  teacherClassGroupAssignments: TeacherClassGroupAssignmentSchema.array(),
  teacherSubjectAssignments: TeacherSubjectAssignmentSchema.array(),
  teachers: TeacherSchema.array(),
  teachingGroups: TeachingGroupSchema.array(),
})

export type ImportDataInput = z.infer<typeof ImportDataInputSchema>

export const ImporterAlloweddMimeTypeSchema = z.enum([
  'application/json',
  'application/xml',
  'text/csv',
  'text/plain',
  'text/xml',
])

export const FormDataFileSchema = createFormDataFileSchema(
  ImporterAlloweddMimeTypeSchema.options
)

export const ParseImporterFileInputSchema = z.object({
  file: FormDataFileSchema,
  schoolYearId: SchoolYearIdSchema,
  type: z.enum(['indiware']),
})

export type ParseImporterFileInput = z.infer<
  typeof ParseImporterFileInputSchema
>
