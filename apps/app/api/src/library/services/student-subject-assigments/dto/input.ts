import { z } from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'

export const UpsertStudentSubjectAssignmentInputSchema = z.object({
  curriculumItemId: CurriculumItemIdSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
  subjectId: SubjectIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
})

export type UpsertStudentSubjectAssignmentInput = z.infer<
  typeof UpsertStudentSubjectAssignmentInputSchema
>
