import type { Student } from '@repo/api/library/entites/student/student.js'
import { createNanoId } from '@repo/utils'
import { createDialog } from '@/lib/create-dialog.js'

export const useEditStudentSheet = createDialog<{
  studentId: Student['id']
  tabId: 'general' | 'semester'
  mode: 'update' | 'insert'
}>('edit-student-sheet')

export const createNewStudent = () => {
  useEditStudentSheet.open({
    mode: 'insert',
    studentId: createNanoId<Student['id']>(),
    tabId: 'general',
  })
}
