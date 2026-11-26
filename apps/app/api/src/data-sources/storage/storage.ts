import { readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ensureArray, type MaybeArray, tryCatch } from '@repo/utils'
import { ensureFile, pathExists, remove } from 'fs-extra/esm'

export interface FileStorageOptions<T extends string> {
  buckets: Record<
    T,
    {
      absolutePath: string
    }
  >
}

export class FileStorage<T extends string> {
  private buckets = new Map<T, string>()

  public constructor(private options: FileStorageOptions<T>) {
    this.options = options
  }

  private getFullBucketPath({
    bucket,
    filePath,
  }: {
    bucket: T
    filePath: string
  }): string {
    const bucketPath = this.options.buckets[bucket]?.absolutePath
    if (!bucketPath) {
      throw new Error(`Bucket not found: ${bucket}`)
    }
    return join(bucketPath, filePath)
  }

  public async saveFile({
    buffer,
    filePath,
    bucket,
  }: {
    buffer: Buffer
    filePath: string
    bucket: T
  }): Promise<string> {
    const absoluteFilePath = this.getFullBucketPath({
      bucket,
      filePath,
    })

    await ensureFile(absoluteFilePath)

    await writeFile(absoluteFilePath, Buffer.from(buffer))

    return filePath
  }

  public async deleteFile({
    bucket,
    filePath,
  }: {
    bucket: T
    filePath: MaybeArray<string>
  }): Promise<void> {
    const filePaths = ensureArray(filePath)

    await Promise.all(
      filePaths.map((path) =>
        remove(this.getFullBucketPath({ bucket, filePath: path }))
      )
    )
  }

  public async getFullFilePath({
    bucket,
    filePath,
  }: {
    bucket: T
    filePath: string
  }): Promise<string | null> {
    const fullFilePath = this.getFullBucketPath({
      bucket,
      filePath,
    })

    const doesFileExist = await pathExists(fullFilePath)

    if (!doesFileExist) {
      return null
    }

    return fullFilePath
  }

  public async readFile({
    bucket,
    filePath,
  }: {
    bucket: T
    filePath: string
  }): Promise<Buffer | null> {
    const absoluteFilePath = await this.getFullFilePath({
      bucket,
      filePath,
    })

    if (!absoluteFilePath) {
      return null
    }

    const fileBuffer = await tryCatch(() => readFile(absoluteFilePath))

    if (fileBuffer.error) {
      throw new Error('Failed to read file', {
        cause: fileBuffer.error,
      })
    }

    return Buffer.from(fileBuffer.value)
  }

  public async readFileSize({
    bucket,
    filePath,
  }: {
    bucket: T
    filePath: string
  }): Promise<number> {
    const fullFilePath = this.getFullBucketPath({ bucket, filePath })

    const fileExists = await pathExists(fullFilePath)

    if (!fileExists) {
      return 0
    }

    const fileStat = await stat(fullFilePath)

    return fileStat.size
  }
}
