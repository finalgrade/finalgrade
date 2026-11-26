import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { SettingsMenu } from '@repo/ui/components/settings-menu.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import type { Saluation } from '@repo/utils'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { PiDotsThreeBold } from 'react-icons/pi'
import { teacherCollection } from '@/api/db/teacher.js'
import { GeneralTabContent } from './general-tab/index.js'
import { SemesterTabContent } from './semester-tab/index.js'
import { useEditTeacherSheet } from './use-edit-teacher-sheet.js'

export const salutationOptions = Object.entries({
  mr: 'Herr',
  ms: 'Frau',
  none: 'Keine',
} satisfies Record<Saluation, string>).map(([value, label]) => {
  return { label, value }
})

export const EditTeacherSheet = () => {
  const isOpen = useEditTeacherSheet((s) => s.isOpen)
  const tabId = useEditTeacherSheet((s) => s.props?.tabId || 'general')
  const teacherId = useEditTeacherSheet((s) => s.props?.teacherId || null)

  const { data: teacher } = useLiveQuery({
    query: (q) => {
      if (!teacherId) {
        return null
      }

      return q
        .from({ t: teacherCollection })
        .where(({ t }) => eq(t.id, teacherId))
        .findOne()
    },
  })

  const teacherDisplayName = teacher
    ? `${teacher.firstName} ${teacher.lastName}`
    : ''

  return (
    <Sheet.Root
      state={{
        isOpen,
        tabId,
      }}
      onChangeState={(next) => {
        useEditTeacherSheet.setState({
          isOpen: next.isOpen,
          props: {
            tabId: next.tabId as 'general' | 'semester',
          },
        })
      }}
    >
      <Sheet.Header>
        <Sheet.Title title={teacherDisplayName || 'Lehrer'}>
          <SettingsMenu>
            <SettingsMenu.Trigger>
              <PiDotsThreeBold />
            </SettingsMenu.Trigger>
            <SettingsMenu.Items>
              <SettingsMenu.Item
                disabled={!teacherId}
                onClick={() => {
                  showAlertDialog({
                    description:
                      'Sind Sie sicher, dass Sie diesen Lehrer löschen möchten?',
                    onConfirm: async () => {
                      if (!teacherId) {
                        return
                      }
                      teacherCollection.delete(teacherId)
                      useEditTeacherSheet.close()
                    },
                    title: 'Lehrer löschen',
                  })
                }}
              >
                Löschen
              </SettingsMenu.Item>
            </SettingsMenu.Items>
          </SettingsMenu>
        </Sheet.Title>
        <Sheet.TabList>
          <Sheet.TabTrigger value="general">Allgemein</Sheet.TabTrigger>
          <Sheet.TabTrigger value="semester">Semester</Sheet.TabTrigger>
        </Sheet.TabList>
      </Sheet.Header>

      <Sheet.Tabs>
        <GeneralTabContent />
        <SemesterTabContent />
      </Sheet.Tabs>
    </Sheet.Root>
  )
}
