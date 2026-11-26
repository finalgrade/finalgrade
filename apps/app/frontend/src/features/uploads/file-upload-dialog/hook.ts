import type { Upload } from '@repo/api/library/entites/uploads/upload.js'
import { createDialog } from '@/lib/create-dialog.js'

export const useFileUploadDialog = createDialog('file-upload-dialog', {
  highlightedItemId: null as Upload['id'] | null,
  searchTerm: '',
  selectedItemId: null as Upload['id'] | null,
})
