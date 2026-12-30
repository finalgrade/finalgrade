import { z } from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { StudentSubjectAssignmentIdSchema } from '#api/library/entites/student-subject-assignment/subject-assignment.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeachingGroupIdSchema } from '#api/library/entites/teaching-groups/teaching-group.js'

export const ListStudentSubjectAssignmentArgsSchema = z.object({
  schoolYearIds: SchoolYearIdSchema.array(),
})

export type ListStudentSubjectAssignmentArgs = z.infer<
  typeof ListStudentSubjectAssignmentArgsSchema
>

export const StudentSubjectAssignmentOutputSchema = z.object({
  curriculumItemId: CurriculumItemIdSchema,
  id: StudentSubjectAssignmentIdSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  studentId: StudentIdSchema,
  subjectId: SubjectIdSchema,
  teachingGroupId: TeachingGroupIdSchema.nullable(),
})

export type StudentSubjectAssignmentOutput = z.infer<
  typeof StudentSubjectAssignmentOutputSchema
>
