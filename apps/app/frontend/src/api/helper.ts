// import type { Upload } from '@repo/api/library/entites/uploads/upload.js'
// import type { GetFileInput } from '@repo/api/library/services/uploads/dto/input.js'
// import { honoClient } from './adapters/hono.js'

// export const createUploadImageUrl = (
//   uploadId: Upload['id'],
//   imageSize: GetFileInput['imageSize'] = 'original'
// ) => {
//   let url = honoClient.api.upload[':id']
//     .$url({
//       param: {
//         id: uploadId,
//       },
//     })
//     .toString()

//   if (imageSize) {
//     url += `?size=${imageSize}`
//   }

//   return url
// }

import type { Upload } from '@repo/api/library/entites/uploads/upload.js'
import { createImageUrl } from '@repo/api/library/services/uploads/create-img-url.js'
import type { GetFileInput } from '@repo/api/library/services/uploads/dto/input.js'
import { API_URL } from './adapters/hono.js'

export const createUploadImageUrl = (
  uploadId: Upload['id'],
  imageSize: GetFileInput['imageSize'] = 'lg'
) => {
  return createImageUrl({
    imageSize,
    origin: API_URL,
    uploadId,
  })
}
