import type { Upload } from '../entites/uploads/upload.js'

export const cleanUpload = (u: Upload): Upload => ({
  ...u,
  displayName: u.displayName.trim(),
  originalName: u.originalName.trim(),
})
