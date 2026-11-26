import { basename, extname } from 'node:path'
import {
  asyncFlatMap,
  asyncMap,
  createNanoId,
  FileNameSchema,
  tryCatch,
} from '@repo/utils'
import { cleanUpload } from '#api/library/cleaner/upload.js'
import type { Upload } from '#api/library/entites/uploads/upload.js'
import {
  ALLOWED_FILE_COUNT,
  AllowedFontMimetypeSchema,
  type AllowedMimetype,
  AllowedMimetypeSchema,
  AllowedPixelImageMimetypeSchema,
  AllowedSVGMimetypeSchema,
  FileExtensionSchema,
  imageSizeMap,
} from './const.js'
import type {
  GetFileInput,
  UpdateUploadInput,
  UploadInput,
} from './dto/input.js'
import type { UploadOutput } from './dto/output.js'
import {
  calculateChecksum,
  createDateBasedFilePath,
  createFileNameByImageSize,
  parseImageUpload,
  resizeImage,
} from './image-helper.js'
import { sanitizeSVG } from './sanitize-svg.js'

export interface StoredFileResult {
  buffer: Buffer<ArrayBufferLike>
  mimetype: AllowedMimetype
  fileExtension: string
  originalName: string
  content: UploadContentType
}

import { SystemError } from '@repo/utils'
import { APP_CONTRACT } from '#api/constants/app-contract.js'
import type { UploadContentType } from '#api/library/entites/uploads/content-type.js'
import { Service } from '../service.js'
import { analyseFontFile } from './font-helper.js'

export class UploadService extends Service {
  public async list(): Promise<UploadOutput[]> {
    const uploads = await this.ctx.store.uploads.getAll()

    return uploads.map((upload) => ({
      content: upload.content,
      createdAt: upload.createdAt.toISOString(),
      displayName: upload.displayName,
      extension: upload.extension,
      id: upload.id,
      mimeType: upload.mimeType,
      sizeBytes: upload.sizeBytes,
      updatedAt: upload.updatedAt.toISOString(),
      userId: upload.userId,
    }))
  }

  public async create(inputs: UploadInput): Promise<Upload['id'][]> {
    const existingUploads = await this.ctx.store.uploads.getAll()

    const userId = this.getSessionUser()?.id || null
    const now = new Date()

    if (inputs.files.length > ALLOWED_FILE_COUNT) {
      throw new SystemError(
        `Exceeded maximum file count of ${ALLOWED_FILE_COUNT}`,
        'BAD_REQUEST'
      )
    }

    const parsedFiles = await Promise.all(
      inputs.files.map(async (file) => {
        const sanitizedFileName = FileNameSchema.parse(file.name)
        const ext = extname(sanitizedFileName)
        FileExtensionSchema.parse(ext)

        const fileSize = file.size

        if (fileSize > APP_CONTRACT.maxRequestBodyBytes) {
          throw new SystemError(
            `File size exceeds the maximum allowed size of ${APP_CONTRACT.maxRequestBodyBytes} bytes`,
            'BAD_REQUEST'
          )
        }

        const validFormat = AllowedMimetypeSchema.safeParse(file.type)

        if (!validFormat.success) {
          throw new SystemError(
            `Unsupported file type: ${file.type}`,
            'BAD_REQUEST'
          )
        }

        if (AllowedPixelImageMimetypeSchema.safeParse(file.type).success) {
          try {
            const processedImage = await parseImageUpload(file)

            return {
              buffer: processedImage.buffer,
              content: {
                height: processedImage.size.height,
                type: 'image',
                width: processedImage.size.width,
              },
              fileExtension: processedImage.extension,
              mimetype: processedImage.mimetype,
              originalName: sanitizedFileName,
            } satisfies StoredFileResult
          } catch (error) {
            throw new SystemError(
              `Failed to process image: ${error instanceof Error ? error.message : String(error)}`,
              'BAD_REQUEST'
            )
          }
        }

        if (AllowedSVGMimetypeSchema.safeParse(file.type).success) {
          const arrayBuffer = await file.arrayBuffer()
          const buffer = Buffer.from(arrayBuffer)

          const sanitizedBuffer = sanitizeSVG(buffer)

          return {
            buffer: sanitizedBuffer,
            content: {
              type: 'svg',
            },
            fileExtension: '.svg',
            mimetype: file.type as AllowedMimetype,
            originalName: sanitizedFileName,
          } satisfies StoredFileResult
        }

        if (AllowedFontMimetypeSchema.safeParse(file.type).success) {
          const arrayBuffer = await file.arrayBuffer()
          const buffer = Buffer.from(arrayBuffer)

          const fontContent = analyseFontFile(buffer)

          return {
            buffer,
            content: fontContent,
            fileExtension: ext,
            mimetype: file.type as AllowedMimetype,
            originalName: sanitizedFileName,
          } satisfies StoredFileResult
        }

        throw new SystemError(
          `Unsupported file type: ${file.type}`,
          'BAD_REQUEST'
        )
      })
    )

    const upsertedUploads = await this.ctx.store.uploads.upsert(
      await asyncMap(parsedFiles, async (parsedFile) => {
        const id = createNanoId<Upload['id']>()
        const fileName = createNanoId() + parsedFile.fileExtension

        const filePath = createDateBasedFilePath(fileName)

        const filePathResult = await tryCatch(() =>
          this.ctx.storage.saveFile({
            bucket: 'uploads',
            buffer: parsedFile.buffer,
            filePath,
          })
        )

        if (filePathResult.error) {
          throw new SystemError('Failed to save file', 'BAD_REQUEST', {
            cause: filePathResult.error,
          })
        }

        const SHA256Checksum = calculateChecksum(parsedFile.buffer)

        const existingUploadWithSameChecksum = existingUploads.find(
          (upload) => upload.SHA256Checksum === SHA256Checksum
        )

        if (existingUploadWithSameChecksum) {
          this.ctx.logger.info(
            `Upload with same checksum already exists. Reusing existing upload with id ${existingUploadWithSameChecksum.id}`
          )
          return existingUploadWithSameChecksum
        }

        return cleanUpload({
          content: parsedFile.content,
          createdAt: now,
          displayName: parsedFile.originalName,
          extension: parsedFile.fileExtension,
          filePath: filePathResult.value,
          id,
          mimeType: parsedFile.mimetype,
          originalName: parsedFile.originalName,
          SHA256Checksum,
          sizeBytes: parsedFile.buffer.byteLength,
          updatedAt: now,
          userId,
        })
      })
    )

    return upsertedUploads.map((upload) => upload.id)
  }

  public async update(inputs: UpdateUploadInput[]): Promise<Upload['id'][]> {
    const uploads = await this.ctx.store.uploads.getAll({
      ids: inputs.map((input) => input.id),
    })

    const now = new Date()

    const upsertedUploads = await this.ctx.store.uploads.upsert(
      await asyncFlatMap(inputs, async (input) => {
        const existing = uploads.find((u) => u.id === input.id)

        if (!existing) {
          return []
        }

        return cleanUpload({
          ...existing,
          displayName: input.displayName,
          updatedAt: now,
        })
      })
    )

    return upsertedUploads.map((upload) => upload.id)
  }

  public async delete(uploadIds: Upload['id'][]): Promise<Upload['id'][]> {
    const uploads = await this.ctx.store.uploads.getAll({ ids: uploadIds })

    const filePaths = uploads.map((upload) => upload.filePath)

    await this.ctx.storage.deleteFile({
      bucket: 'uploads',
      filePath: filePaths,
    })

    await this.ctx.store.uploads.delete(uploadIds)

    return uploads.map((upload) => upload.id)
  }

  public async getFileById(input: GetFileInput): Promise<{
    fullFilePath: string
    mimeType: string
    sizeBytes: number
    name: string
  } | null> {
    const upload = await this.ctx.store.uploads.getById(input.id)

    if (!upload) {
      return null
    }

    const canBeResized =
      !!AllowedPixelImageMimetypeSchema.safeParse(upload.mimeType).success &&
      input.imageSize &&
      input.imageSize !== 'original'

    if (!canBeResized) {
      const fullFilePath = await this.ctx.storage.getFullFilePath({
        bucket: 'uploads',
        filePath: upload.filePath,
      })

      if (!fullFilePath) {
        return null
      }

      return {
        fullFilePath,
        mimeType: upload.mimeType,
        name: upload.displayName,
        sizeBytes: upload.sizeBytes,
      }
    }

    const resizedImageFileName = createFileNameByImageSize({
      fileName: basename(upload.filePath),
      imageSize: input.imageSize,
    })

    const existingResizedImageFilePath = await this.ctx.storage.getFullFilePath(
      {
        bucket: 'temp',
        filePath: resizedImageFileName,
      }
    )

    if (existingResizedImageFilePath) {
      // read size
      const fileSize = await this.ctx.storage.readFileSize({
        bucket: 'temp',
        filePath: resizedImageFileName,
      })
      return {
        fullFilePath: existingResizedImageFilePath,
        mimeType: upload.mimeType,
        name: upload.displayName,
        sizeBytes: fileSize,
      }
    }

    const imageBuffer = await this.ctx.storage.readFile({
      bucket: 'uploads',
      filePath: upload.filePath,
    })

    if (!imageBuffer) {
      throw new SystemError('Failed to read original image file', 'BAD_REQUEST')
    }

    const imageWidth = imageSizeMap[input.imageSize].width

    const resizedImageBuffer = await resizeImage({
      imageBuffer,
      width: imageWidth,
    })

    // we use no sub dirs in temp bucket
    const resizedImageFilePath = resizedImageFileName

    await this.ctx.storage.saveFile({
      bucket: 'temp',
      buffer: resizedImageBuffer,
      filePath: resizedImageFilePath,
    })

    const fileSize = await this.ctx.storage.readFileSize({
      bucket: 'temp',
      filePath: resizedImageFilePath,
    })

    const fullFilePath = await this.ctx.storage.getFullFilePath({
      bucket: 'temp',
      filePath: resizedImageFilePath,
    })

    if (!fullFilePath) {
      throw new SystemError(
        'Failed to get full file path of resized image',
        'BAD_REQUEST'
      )
    }

    return {
      fullFilePath,
      mimeType: upload.mimeType,
      name: upload.displayName,
      sizeBytes: fileSize,
    }
  }
}
