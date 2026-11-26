import { ImporterDialog } from '@/components/importer/dialog.jsx'
import { Importer } from '@/components/importer/index.js'
import { useImportClassGroupDialog } from './hook.js'

export const ImportClassGroupDialog = () => {
  const isOpen = useImportClassGroupDialog((s) => s.isOpen)

  return (
    <ImporterDialog
      isOpen={isOpen}
      onOpenChange={useImportClassGroupDialog.close}
    >
      <Importer.Root name="classgroup-import">
        <Importer.Upload />

        <Importer.Configurator>
          <Importer.Steps>
            <Importer.SubjectMapper />
            <Importer.StudentMapper />
            <Importer.ClassGroupMapper />

            <Importer.CourseToSubjectMapper />

            <Importer.ClassGroupSelector />
            <Importer.ClassGroupSelector />
            <Importer.TeachingGroupSelector />

            <Importer.Summary onClose={useImportClassGroupDialog.close} />
          </Importer.Steps>
          <Importer.Navigation />
        </Importer.Configurator>
      </Importer.Root>
    </ImporterDialog>
  )
}
