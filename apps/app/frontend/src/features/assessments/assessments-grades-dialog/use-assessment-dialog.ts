import type { Assessment } from '@repo/api/library/entites/assessment/assessment.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { createDialog } from '@/lib/create-dialog.js'

export const useAssessmentGradesDialog = createDialog(
  'assessment-grades-dialog',
  {
    assessmentId: null as Assessment['id'] | null,
    studentId: null as Student['id'] | null,
  }
)
