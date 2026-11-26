import { AlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Toaster } from '@repo/ui/components/toaster.js'
import { EditClassGroupSheet } from '@/features/class-groups/sheets/edit-classgroup-sheet/index.js'
import { EditCurriculumItemSheet } from '@/features/curriculum/sheets/edit-curriculum-item/sheet.js'
import { SettingsDialog } from '@/features/settings/settings-dialog.js'
import { EditStudentSheet } from '@/features/students/sheets/edit-student-sheet/index.js'
import { EditTeacherSheet } from '@/features/teachers/sheets/edit-teacher-sheet/index.js'
import { EditUserSheet } from '@/features/users/sheets/edit-user-sheet/index.js'

export const DialogRegister = () => {
  return (
    <>
      <SettingsDialog />
      <EditStudentSheet />
      <EditTeacherSheet />
      <EditUserSheet />
      <EditClassGroupSheet />
      <EditCurriculumItemSheet />

      <AlertDialog />

      <Toaster />
    </>
  )
}
