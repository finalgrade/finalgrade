import { ImporterDialog } from '@/components/importer/dialog.jsx'
import { Importer } from '@/components/importer/index.js'
import { useImportTeacherDialog } from './hook.js'

export const ImportTeacherDialog = () => {
  const isOpen = useImportTeacherDialog((s) => s.isOpen)

  return (
    <ImporterDialog isOpen={isOpen} onOpenChange={useImportTeacherDialog.close}>
      <Importer.Root name="teacher-import">
        <Importer.Upload />

        <Importer.Configurator>
          <Importer.Steps>
            <Importer.SubjectMapper />
            <Importer.ClassGroupMapper />
            <Importer.TeacherMapper />

            <Importer.ClassGroupSelector />
            <Importer.TeacherSelector />

            <Importer.Summary onClose={useImportTeacherDialog.close} />
          </Importer.Steps>
          <Importer.Navigation />
        </Importer.Configurator>
      </Importer.Root>
    </ImporterDialog>
  )
}
