import { createHash } from 'node:crypto'
import { basename, extname, join } from 'node:path'
import { tryCatch } from '@repo/utils'
import sharp from 'sharp'
import type { AllowedPixelImageMimetype } from './const.js'
import type { GetFileInput } from './dto/input.js'

export interface ProcessedImage {
  buffer: Buffer<ArrayBufferLike>
  mimetype: AllowedPixelImageMimetype
  extension: string
  size: {
    width: number
    height: number
  }
}

export const parseImageUpload = async (file: File) => {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const imageResult = await tryCatch(() => sharp(Buffer.from(buffer)))

  if (imageResult.error) {
    throw new Error('Failed to parse image', {
      cause: imageResult.error,
    })
  }

  const image = imageResult.value

  const metadata = await image.metadata()

  if (!metadata.width || !metadata.height) {
    throw new Error('Invalid image dimensions')
  }

  // 4. Re-encoding the image to ensure it's in a consistent format and to optimize it for web use.
  const processedBuffer = await sharp(buffer)
    .rotate() // auto-orient
    .toFormat('webp', { quality: 85 })
    .toBuffer()

  return {
    buffer: processedBuffer,
    extension: '.webp',
    mimetype: 'image/webp',
    size: {
      height: metadata.height,
      width: metadata.width,
    },
  } as ProcessedImage
}

export const resizeImage = async ({
  imageBuffer,
  width,
}: {
  imageBuffer: Buffer
  width: number
}): Promise<Buffer> => {
  const resizedImage = sharp(imageBuffer).rotate()

  resizedImage.resize(width)

  return resizedImage.toBuffer()
}

export const calculateChecksum = (fileBuffer: Buffer): string => {
  const hash = createHash('sha256')
  hash.update(fileBuffer)

  return hash.digest('hex')
}

export const createDateBasedFilePath = (fileName: string): string => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  const fileDir = join(year.toString(), month.toString())

  const filePath = join(fileDir, fileName)
  return filePath
}

export const createFileNameByImageSize = ({
  fileName,
  imageSize,
}: {
  fileName: string
  imageSize: GetFileInput['imageSize']
}) => {
  if (imageSize === 'original') {
    return fileName
  }

  const ext = extname(fileName)
  const baseName = basename(fileName, ext)

  return `${baseName}_${imageSize}${ext}`
}
