import { useNavigate } from '@tanstack/react-router'
import {
  PiArticleNyTimesDuotone,
  PiCalendarBlankDuotone,
  PiGearDuotone,
  PiStudentDuotone,
  PiUsersDuotone,
} from 'react-icons/pi'
import type { DocumentRouteSearch } from '@/routes/_authenticated/documents.jsx'
import { useDocumentPageParams } from '../hooks.js'
import { Dialog } from './dialog-components.jsx'
import { MultiAttendanceForm } from './tabs/attendance.jsx'
import { ClassGroupForm } from './tabs/class-group.jsx'
import { MultiNarrativeEvaluationForm } from './tabs/narrative-evaluation.jsx'
import { TemplateOptionsForm } from './tabs/template-options.jsx'
import { TextTemplateSelectForm } from './tabs/text-templates-select.jsx'

export const BatchDialog = () => {
  const { batchDialogIsOpen } = useDocumentPageParams()

  const navigate = useNavigate({
    from: '/documents',
  })

  return (
    <Dialog.Root
      isOpen={batchDialogIsOpen}
      onClose={() =>
        navigate({
          replace: true,
          search: (prev) =>
            ({
              ...prev,
              batchDialogIsOpen: false,
            }) satisfies DocumentRouteSearch,
        })
      }
      onNavigate={(tab) => {
        navigate({
          replace: true,
          search: (prev) =>
            ({
              ...prev,
              activeBatchDialogTab: tab,
            }) satisfies DocumentRouteSearch,
        })
      }}
    >
      <Dialog.Sidebar>
        <Dialog.SidebarItem tabName="classgroup" icon={<PiUsersDuotone />}>
          Klasse
        </Dialog.SidebarItem>
        <Dialog.SidebarItem
          tabName="attendance"
          icon={<PiCalendarBlankDuotone />}
        >
          Fehltage
        </Dialog.SidebarItem>
        <Dialog.SidebarItem
          tabName="narrative-evaluation"
          icon={<PiArticleNyTimesDuotone />}
        >
          Berichte
        </Dialog.SidebarItem>
        <Dialog.SidebarItem tabName="comments" icon={<PiStudentDuotone />}>
          Kommentare
        </Dialog.SidebarItem>
        <Dialog.SidebarItem tabName="template-options" icon={<PiGearDuotone />}>
          Optionen
        </Dialog.SidebarItem>
      </Dialog.Sidebar>

      <Dialog.Content tabName="classgroup">
        <ClassGroupForm />
      </Dialog.Content>

      <Dialog.Content tabName="attendance">
        <MultiAttendanceForm />
      </Dialog.Content>
      <Dialog.Content tabName="comments">
        <TextTemplateSelectForm />
      </Dialog.Content>
      <Dialog.Content tabName="narrative-evaluation">
        <MultiNarrativeEvaluationForm />
      </Dialog.Content>
      <Dialog.Content tabName="template-options">
        <TemplateOptionsForm />
      </Dialog.Content>
    </Dialog.Root>
  )
}
