import { type Brand, NameSchema } from '@repo/utils'
import z from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { GroupingModeSchema } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { StudentSemesterIdSchema } from '#api/library/entites/student-semester/student-semester.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { TeacherSubjectAssignmentIdSchema } from '#api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'
import { ImporterParsingResultSchema } from '../importer/types.js'

export const ImportParsingOutputSchema = ImporterParsingResultSchema

export type ImporterParsingOutput = z.infer<typeof ImportParsingOutputSchema>

export type SubjectItemId = Brand<string, 'SubjectItemId'>
export const SubjectItemIdSchema = z
  .string()
  .transform((val) => val as SubjectItemId)

export const ImporterExistingDataOutputSchema = z.object({
  classGroups: z.array(
    z.object({
      gradeLevel: GradeLevelSchema,
      id: ClassGroupIdSchema,
      index: z.number(),
      schoolYearId: SchoolYearIdSchema,
    })
  ),
  maxGradeLevel: GradeLevelSchema,
  minGradeLevel: GradeLevelSchema,
  schoolYearId: SchoolYearIdSchema,
  semesters: z.array(
    z.object({
      id: SemesterIdSchema,
    })
  ),
  studentSemesters: z.array(
    z.object({
      classGroupId: ClassGroupIdSchema.nullable(),
      educationTrack: EducationTrackSchema,
      id: StudentSemesterIdSchema,
      semesterId: SemesterIdSchema,
      studentId: StudentIdSchema,
    })
  ),
  studentSubjectSemesters: z.array(
    z.object({
      semesterId: SemesterIdSchema,
      studentId: StudentIdSchema,
      subjectId: SubjectIdSchema,
      teachingGroupId: TeachingGroupIdSchema.nullable(),
    })
  ),
  students: z.array(
    z.object({
      dateOfBirth: z.string().nullable(),
      firstName: NameSchema,
      id: StudentIdSchema,
      lastName: NameSchema,
    })
  ),
  subjectItems: z.array(
    z.object({
      curriculumItem: z.object({
        displayName: NameSchema,
        id: z.string(),
      }),
      displayName: NameSchema,
      id: SubjectItemIdSchema,
      subject: z.object({
        displayName: NameSchema,
        id: SubjectIdSchema,
      }),
      subjectConfig: z.object({
        gradeLevel: GradeLevelSchema,
        groupingMode: GroupingModeSchema,
        semesterDisplayName: NameSchema,
      }),
    })
  ),
  subjects: z.array(
    z.object({
      displayName: NameSchema,
      id: SubjectIdSchema,
    })
  ),
  teacherSubjectAssignments: z.array(
    z.object({
      classGroupId: ClassGroupIdSchema.nullable(),
      id: TeacherSubjectAssignmentIdSchema,
      semesterId: SemesterIdSchema,
      subjectId: SubjectIdSchema,
      teacherId: TeacherIdSchema,
      teachingGroupId: TeachingGroupIdSchema.nullable(),
    })
  ),
  teachers: z.array(
    z.object({
      alias: z.string().array(),
      firstName: NameSchema,
      id: TeacherIdSchema,
      lastName: NameSchema,
    })
  ),
  teachingGroups: z.array(
    z.object({
      displayName: NameSchema,
      gradeLevels: GradeLevelSchema.array(),
      id: TeachingGroupIdSchema,
      index: z.number(),
      subjectId: SubjectIdSchema,
    })
  ),
})

export type ImporterExistingDataOutput = z.infer<
  typeof ImporterExistingDataOutputSchema
>
