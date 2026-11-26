import type { Upload } from '#api/library/entites/uploads/upload.js'
import type { ImageSize } from './const.js'

export const createUploadUrl = ({
  uploadId,
  origin,
}: {
  origin: string
  uploadId: Upload['id']
}) => {
  const url = `${origin}/api/uploads/${uploadId}`

  return url
}

export const createImageUrl = ({
  uploadId,
  origin,
  imageSize = 'original',
}: {
  origin: string
  uploadId: Upload['id']
  imageSize: ImageSize
}) => {
  const url = `${createUploadUrl({ origin, uploadId })}?size=${imageSize}`

  return url
}
