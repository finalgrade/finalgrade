import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { SettingsMenu } from '@repo/ui/components/settings-menu.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { PiDotsThreeBold } from 'react-icons/pi'
import { userCollection } from '@/api/db/user.js'
import { GeneralTabContent } from './general-tab/index.js'
import { PasswordTabContent } from './password-tab/index.js'
import { useEditUserSheet } from './use-edit-user-sheet.js'

export const EditUserSheet = () => {
  const isOpen = useEditUserSheet((s) => s.isOpen)
  const tabId = useEditUserSheet((s) => s.props?.tabId || 'general')
  const userId = useEditUserSheet((s) => s.props?.userId || null)

  const { data: user } = useLiveQuery({ query: (q) => {
      if (!userId) {
        return null
      }

      return q
        .from({ u: userCollection })
        .where(({ u }) => eq(u.id, userId))
        .findOne()
    } })

  const userDisplayName = user?.name || ''

  return (
    <Sheet.Root
      state={{
        isOpen,
        tabId,
      }}
      onChangeState={(next) => {
        useEditUserSheet.setState({
          isOpen: next.isOpen,
          props: {
            tabId: next.tabId as 'general' | 'password',
          },
        })
      }}
    >
      <Sheet.Header>
        <Sheet.Title title={userDisplayName || 'Benutzer'}>
          <SettingsMenu>
            <SettingsMenu.Trigger>
              <PiDotsThreeBold />
            </SettingsMenu.Trigger>
            <SettingsMenu.Items>
              <SettingsMenu.Item
                disabled={!userId}
                onClick={() => {
                  showAlertDialog({
                    description:
                      'Sind Sie sicher, dass Sie diesen Benutzer löschen möchten?',
                    onConfirm: async () => {
                      if (!userId) {
                        return
                      }
                      userCollection.delete(userId)
                      useEditUserSheet.close()
                    },
                    title: 'Benutzer löschen',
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
          <Sheet.TabTrigger value="password">Passwort</Sheet.TabTrigger>
        </Sheet.TabList>
      </Sheet.Header>

      <Sheet.Tabs>
        <GeneralTabContent />
        <PasswordTabContent />
      </Sheet.Tabs>
    </Sheet.Root>
  )
}
