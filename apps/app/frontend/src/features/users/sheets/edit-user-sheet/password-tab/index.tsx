import { passwordValidator } from '@repo/api/library/services/user/password-validator.js'
import { Button } from '@repo/ui/components/button.js'
import { TextInput } from '@repo/ui/components/forms/inputs/text.js'
import { PasswordValidator } from '@repo/ui/components/password-validator.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { useState } from 'react'
import { trpc } from '@/api/adapters/trpc.js'
import { userCollection } from '@/api/db/user.js'
import { useEditUserSheet } from '../use-edit-user-sheet.js'

export const PasswordTabContent = () => {
  const userId = useEditUserSheet((s) => s.props?.userId || null)
  const [newPassword, setNewPassword] = useState('')
  const [resetToken, setResetToken] = useState<string | null>(null)
  const [isSetting, setIsSetting] = useState(false)
  const [isResetting, setIsResetting] = useState(false)

  const { data: user } = useLiveQuery({ query: (q) => {
      if (!userId) {
        return null
      }

      return q
        .from({ u: userCollection })
        .where(({ u }) => eq(u.id, userId))
        .findOne()
    } })

  const handleSetPassword = async () => {
    if (!userId || !newPassword || !user) {
      return
    }
    setIsSetting(true)
    try {
      await trpc.users.updatePassword.mutate({
        newPassword,
        oldPassword: '', // We don't need the old password here since this is an admin action
        userId,
      })
      setNewPassword('')
    } finally {
      setIsSetting(false)
    }
  }

  const handleResetPassword = async () => {
    if (!userId) {
      return
    }
    setIsResetting(true)
    setResetToken(null)
    try {
      const token = await trpc.users.resetPassword.mutate(userId)
      setResetToken(token)
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <Sheet.Tab
      value="password"
      title="Passwort"
      description="Passwort des Benutzers verwalten"
    >
      <Sheet.Body>
        <Section.Root>
          <Section.Body>
            <div className="flex flex-col gap-4">
              <div className="text-sm font-medium text-gray-700">
                Passwort setzen
              </div>
              <div className="mb-2 flex gap-4">
                <TextInput
                  type="password"
                  placeholder="Neues Passwort"
                  value={newPassword}
                  onChange={setNewPassword}
                  className="flex-1"
                />
                <Button
                  variant="primary"
                  onClick={handleSetPassword}
                  disabled={!newPassword || !userId || isSetting}
                >
                  Passwort setzen
                </Button>
              </div>

              <PasswordValidator
                password={newPassword}
                passwordValidator={passwordValidator}
              />
            </div>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Body>
            <div className="flex flex-col gap-4">
              <div className="text-sm font-medium text-gray-700">
                Passwort zurücksetzen
              </div>
              <Button
                variant="ghost"
                onClick={handleResetPassword}
                disabled={!userId || isResetting}
              >
                Passwort zurücksetzen
              </Button>
              {resetToken && (
                <div className="flex flex-col gap-1">
                  <div className="text-xs text-gray-500">Reset-Token:</div>
                  <input
                    readOnly
                    value={resetToken}
                    className="w-full rounded-sm border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm"
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                  />
                </div>
              )}
            </div>
          </Section.Body>
        </Section.Root>
      </Sheet.Body>
    </Sheet.Tab>
  )
}
