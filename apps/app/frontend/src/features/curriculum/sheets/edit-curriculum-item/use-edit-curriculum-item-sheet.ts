import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import { createNanoId } from '@repo/utils'
import { createDialog } from '@/lib/create-dialog.js'

export const useEditCurriculumItemSheet = createDialog<{
  curriculumItemId: CurriculumItem['id'] | null
  tabId?: 'general' | 'semester'
}>('edit-curriculum-item-sheet')

export const createNewCurriculumItem = () => {
  useEditCurriculumItemSheet.open({
    curriculumItemId: createNanoId<CurriculumItem['id']>(),
    tabId: 'general',
  })
}
