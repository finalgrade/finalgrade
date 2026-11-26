import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createNanoId } from '@repo/utils'
import { createDialog } from '@/lib/create-dialog.js'

export const useEditClassGroupSheet = createDialog<{
  classGroupId: ClassGroup['id']
  tabId: 'general' | 'student'
  mode: 'update' | 'insert'
}>('edit-classgroup-sheet')

export const createNewClassGroup = () => {
  useEditClassGroupSheet.open({
    classGroupId: createNanoId<ClassGroup['id']>(),
    mode: 'insert',
    tabId: 'general',
  })
}
