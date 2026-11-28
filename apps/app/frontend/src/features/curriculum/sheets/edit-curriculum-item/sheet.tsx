import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { SettingsMenu } from '@repo/ui/components/settings-menu.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { PiDotsThreeBold } from 'react-icons/pi'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { useCurriculumItem } from '@/api/queries.jsx'
import { GeneralTab } from './general-tab/index.js'
import { SemesterTab } from './semester-tab/index.js'
import { useEditCurriculumItemSheet } from './use-edit-curriculum-item-sheet.js'

export const EditCurriculumItemSheet = () => {
  const isOpen = useEditCurriculumItemSheet((s) => s.isOpen)
  const tabId = useEditCurriculumItemSheet((s) => s.props?.tabId || 'general')
  const curriculumItemId = useEditCurriculumItemSheet(
    (s) => s.props?.curriculumItemId || ('' as CurriculumItem['id'])
  )

  const { data: curriculumItem } = useCurriculumItem(curriculumItemId)

  return (
    <Sheet.Root
      size="lg"
      state={{
        isOpen,
        tabId,
      }}
      onChangeState={(next) => {
        useEditCurriculumItemSheet.setState({
          isOpen: next.isOpen,
          props: {
            tabId: next.tabId as 'general' | 'semester' | undefined,
          },
        })
      }}
    >
      <Sheet.Header>
        <Sheet.Title
          title={curriculumItem?.displayName || 'Curriculum Eintrag'}
        >
          <SettingsMenu>
            <SettingsMenu.Trigger>
              <PiDotsThreeBold />
            </SettingsMenu.Trigger>
            <SettingsMenu.Items>
              <SettingsMenu.Item
                disabled={!curriculumItemId}
                onClick={() => {
                  showAlertDialog({
                    description:
                      'Sind Sie sicher, dass Sie dieses Curriculum Item löschen möchten?',
                    onConfirm: async () => {
                      if (!curriculumItemId) {
                        return
                      }
                      await curriculumItemCollection.delete(curriculumItemId)
                      useEditCurriculumItemSheet.close()
                    },
                    title: 'Curriculum Item löschen',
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
        <GeneralTab curriculumItemId={curriculumItemId} />
        <SemesterTab curriculumItemId={curriculumItemId} />
      </Sheet.Tabs>
    </Sheet.Root>
  )
}
