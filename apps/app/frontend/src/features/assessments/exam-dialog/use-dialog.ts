import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createDialog } from '@/lib/create-dialog.js'

export const useExamDialog = createDialog('exam-dialog', {
  classGroupId: null as ClassGroup['id'] | null,
  schoolYearId: null as SchoolYearId | null,
  studentId: null as Student['id'] | null,
  subjectId: null as Subject['id'] | null,
  teachingGroupId: null as TeachingGroup['id'] | null,
})
