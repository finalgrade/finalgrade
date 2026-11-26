import z from 'zod'
import { ClassGroupIdSchema } from '#api/library/entites/class-group/class-group.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { TeacherSubjectAssignmentIdSchema } from '#api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'

export const UpsertTeacherSubjectAssignmentInputSchema = z.object({
  classGroupId: ClassGroupIdSchema.nullable(),
  id: TeacherSubjectAssignmentIdSchema,
  semesterId: SemesterIdSchema,
  subjectId: SubjectIdSchema,
  teacherId: TeacherIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
})

export type UpsertTeacherSubjectAssignmentInput = z.infer<
  typeof UpsertTeacherSubjectAssignmentInputSchema
>
