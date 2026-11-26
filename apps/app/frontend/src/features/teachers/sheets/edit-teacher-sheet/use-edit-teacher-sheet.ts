import type { TeacherOutput } from '@repo/api/library/services/teacher/outputs/teacher.js'
import { createDialog } from '@/lib/create-dialog.js'

export const useEditTeacherSheet = createDialog<{
  teacherId: TeacherOutput['id'] | null
  tabId: 'general' | 'semester'
}>('edit-teacher-sheet')

export const createNewTeacher = () => {
  useEditTeacherSheet.open({ tabId: 'general', teacherId: null })
}
