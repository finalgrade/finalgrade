import { ImporterDialog } from '@/components/importer/dialog.jsx'
import { Importer } from '@/components/importer/index.js'
import { useImportTeacherSubjectAssignmentDialog } from './use-import-course-teachers-dialog.js'

export const ImportTeacherSubjectAssignmentDialog = () => {
  const isOpen = useImportTeacherSubjectAssignmentDialog((s) => s.isOpen)

  return (
    <ImporterDialog
      isOpen={isOpen}
      onOpenChange={useImportTeacherSubjectAssignmentDialog.close}
    >
      <Importer.Root name="teacher-subject-assignment">
        <Importer.Upload />

        <Importer.Configurator>
          <Importer.Steps>
            <Importer.SubjectMapper />
            <Importer.StudentMapper />
            <Importer.ClassGroupMapper />

            <Importer.CourseToSubjectMapper />
            <Importer.TeacherMapper />
            <Importer.TeachingGroupMapper />

            <Importer.ClassGroupSelector />
            <Importer.TeacherSelector />
            <Importer.StudentSelector />
            <Importer.TeachingGroupSelector />
            <Importer.SubjectTeacherSelector />

            <Importer.Summary
              onClose={useImportTeacherSubjectAssignmentDialog.close}
            />
          </Importer.Steps>
          <Importer.Navigation />
        </Importer.Configurator>
      </Importer.Root>
    </ImporterDialog>
  )
}
