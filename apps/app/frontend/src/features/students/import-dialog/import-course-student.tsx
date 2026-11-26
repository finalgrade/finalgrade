import { ImporterDialog } from '@/components/importer/dialog.jsx'
import { Importer } from '@/components/importer/index.js'
import { useImportStudentDialog } from './hook.js'

export const ImportStudentDialog = () => {
  const isOpen = useImportStudentDialog((s) => s.isOpen)

  return (
    <ImporterDialog isOpen={isOpen} onOpenChange={useImportStudentDialog.close}>
      <Importer.Root name="student-import">
        <Importer.Upload />

        <Importer.Configurator>
          <Importer.Steps>
            <Importer.SubjectMapper />
            <Importer.StudentMapper />
            <Importer.ClassGroupMapper />

            <Importer.CourseToSubjectMapper />

            <Importer.ClassGroupSelector />
            <Importer.StudentSelector />
            <Importer.TeachingGroupSelector />

            <Importer.Summary onClose={useImportStudentDialog.close} />
          </Importer.Steps>
          <Importer.Navigation />
        </Importer.Configurator>
      </Importer.Root>
    </ImporterDialog>
  )
}
