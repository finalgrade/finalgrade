import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createNanoId } from '@repo/utils'
import { createDialog } from '@/lib/create-dialog.js'

export const useEditTeachingGroupDialog = createDialog<{
  teachingGroupId: TeachingGroup['id']
  subjectId: TeachingGroup['subjectId']
  mode: 'update' | 'insert'
}>('edit-teaching-group-sheet')

export const createNewTeachingGroup = (
  subjectId: TeachingGroup['subjectId']
) => {
  useEditTeachingGroupDialog.open({
    mode: 'insert',
    subjectId,
    teachingGroupId: createNanoId<TeachingGroup['id']>(),
  })
}
