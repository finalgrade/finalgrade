import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { SettingsMenu } from '@repo/ui/components/settings-menu.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { PiDotsThreeBold } from 'react-icons/pi'
import { classGroupCollection } from '@/api/db/class-group.js'
import { useActiveSchoolYear, useClassGroup } from '@/api/queries.jsx'
import { GeneralTabContent } from './general-tab/index.js'
import { StudentsTabContent } from './semester-tab/index.jsx'
import { useEditClassGroupSheet } from './use-edit-classgroup-sheet.js'

export const EditClassGroupSheet = () => {
  const activeSchoolYear = useActiveSchoolYear()
  const isOpen = useEditClassGroupSheet((s) => s.isOpen)
  const tabId = useEditClassGroupSheet((s) => s.props?.tabId || 'general')
  const mode = useEditClassGroupSheet((s) => s.props?.mode)
  const groupId = useEditClassGroupSheet(
    (s) => s.props?.classGroupId || ('' as ClassGroup['id'])
  )

  const { data: classGroup } = useClassGroup(
    groupId,
    activeSchoolYear.schoolYearId
  )

  const displayName = classGroup
    ? createClassGroupDisplayName({
        gradeLevel: classGroup.gradeLevel,
        index: classGroup.index,
      })
    : 'Neue Klasse'

  return (
    <Sheet.Root
      state={{
        isOpen,
        tabId,
      }}
      onChangeState={(next) => {
        useEditClassGroupSheet.setState({
          isOpen: next.isOpen,
          props: {
            classGroupId: groupId,
            tabId: next.tabId as 'general' | 'student' | undefined,
          },
        })
      }}
    >
      <Sheet.Header>
        <Sheet.Title title={displayName}>
          <SettingsMenu>
            <SettingsMenu.Trigger>
              <PiDotsThreeBold />
            </SettingsMenu.Trigger>
            <SettingsMenu.Items>
              <SettingsMenu.Item
                disabled={!groupId}
                onClick={() => {
                  showAlertDialog({
                    description:
                      'Sind Sie sicher, dass Sie diese Klasse löschen möchten?',
                    onConfirm: async () => {
                      if (!groupId) {
                        return
                      }
                      await classGroupCollection.delete(groupId)
                      useEditClassGroupSheet.close()
                    },
                    title: 'Klasse löschen',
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
          {mode === 'update' && (
            <Sheet.TabTrigger value="student">Schüler</Sheet.TabTrigger>
          )}
        </Sheet.TabList>
      </Sheet.Header>

      <Sheet.Tabs>
        <GeneralTabContent />
        <StudentsTabContent />
      </Sheet.Tabs>
    </Sheet.Root>
  )
}
