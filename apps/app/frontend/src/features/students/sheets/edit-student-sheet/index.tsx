import type { Student } from '@repo/api/library/entites/student/student.js'
import { shortenHumanFirstName } from '@repo/api/library/services/document/human-name-helper.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { SettingsMenu } from '@repo/ui/components/settings-menu.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { PiDotsThreeBold } from 'react-icons/pi'
import { studentCollection } from '@/api/db/student.js'
import { GeneralTabContent } from './general-tab/index.js'
import { SemesterTabContent } from './semester-tab/index.js'
import { useEditStudentSheet } from './use-edit-student-sheet.js'

export const EditStudentSheet = () => {
  const isOpen = useEditStudentSheet((s) => s.isOpen)
  const tabId = useEditStudentSheet((s) => s.props?.tabId || 'general')
  const studentId = useEditStudentSheet(
    (s) => s.props?.studentId || ('' as Student['id'])
  )

  const { data: student } = useLiveQuery({ query: (q) => {
      if (!studentId) {
        return null
      }

      return q
        .from({ s: studentCollection })
        .where(({ s }) => eq(s.id, studentId))
        .findOne()
    } })

  const studentDisplayName = student
    ? `${shortenHumanFirstName(student.firstName || '')} ${student.lastName}`
    : ''

  return (
    <Sheet.Root
      state={{
        isOpen,
        tabId,
      }}
      onChangeState={(next) => {
        useEditStudentSheet.setState({
          isOpen: next.isOpen,
          props: {
            studentId,
            tabId: next.tabId as 'general' | 'semester' | undefined,
          },
        })
      }}
    >
      <Sheet.Header>
        <Sheet.Title title={studentDisplayName || 'Schüler'}>
          <SettingsMenu>
            <SettingsMenu.Trigger>
              <PiDotsThreeBold />
            </SettingsMenu.Trigger>
            <SettingsMenu.Items>
              <SettingsMenu.Item
                disabled={!studentId}
                onClick={() => {
                  showAlertDialog({
                    description:
                      'Sind Sie sicher, dass Sie diesen Schüler löschen möchten?',
                    onConfirm: async () => {
                      if (!studentId) {
                        return
                      }
                      await studentCollection.delete(studentId)
                      useEditStudentSheet.close()
                    },
                    title: 'Schüler löschen',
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
