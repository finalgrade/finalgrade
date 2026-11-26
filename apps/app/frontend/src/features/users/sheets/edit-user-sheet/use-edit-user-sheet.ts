import type { UserOutput } from '@repo/api/library/services/user/outputs/user.js'
import { createDialog } from '@/lib/create-dialog.js'

export const useEditUserSheet = createDialog<{
  userId: UserOutput['id'] | null
  tabId: 'general' | 'password'
}>('edit-user-sheet')

export const createNewUser = () => {
  useEditUserSheet.open({ tabId: 'general', userId: null })
}
