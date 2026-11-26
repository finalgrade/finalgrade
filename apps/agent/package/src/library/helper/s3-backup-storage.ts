import { randomUUID } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, rename } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'
import { type AnyVersionedSchema, runBatchesInSequence } from '@repo/utils'
import { remove } from 'fs-extra/esm'
import type z from 'zod'

const METADATA_FILE = 'backup.json'
const ENCRYPTED_FILE = 'backup.age'

export interface S3BackupStorageConfig<
  TMeta extends { createdAt: string },
  K extends keyof TMeta & string,
> {
  accessKeyId: string
  secretAccessKey: string
  bucketName: string
  endpoint: string
  keyPrefix?: string
  /** Top-level directory of this backup type in the bucket, e.g. `backups`. */
  rootDir: string
  /** Metadata fields (in this order) that form the object path below `rootDir`. */
  keyFields: readonly K[]
  metadataSchema: AnyVersionedSchema<z.ZodType<TMeta>>
}

/**
 * Stores encrypted backups with a metadata file in an S3 bucket.
 * Layout: `<keyPrefix>/<rootDir>/<keyField 1>/.../<keyField n>/backup.{age,json}`
 */
export class S3BackupStorage<
  TMeta extends { createdAt: string },
  K extends keyof TMeta & string,
> implements Disposable
{
  private client: S3Client
  private bucketName: string
  private keyPrefix: string
  private rootDir: string
  private keyFields: readonly K[]
  private metadataSchema: AnyVersionedSchema<z.ZodType<TMeta>>

  public constructor(config: S3BackupStorageConfig<TMeta, K>) {
    this.bucketName = config.bucketName
    this.keyPrefix = this.normalizeOptionalPrefix(config.keyPrefix)
    this.rootDir = this.assertSafeSegment(config.rootDir)
    this.keyFields = config.keyFields
    this.metadataSchema = config.metadataSchema

    this.client = new S3Client({
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      endpoint: config.endpoint,
      forcePathStyle: true,
      region: 'auto',
    })
  }

  public destroy(): void {
    this.client.destroy()
  }

  public async upload({
    metadata,
    encryptedFilePath,
    objectMetadata,
  }: {
    metadata: TMeta
    encryptedFilePath: string
    /** User metadata of the encrypted object. */
    objectMetadata?: Record<string, string>
  }): Promise<void> {
    const encryptedKey = this.createObjectKey(metadata, ENCRYPTED_FILE)
    const metadataKey = this.createObjectKey(metadata, METADATA_FILE)

    try {
      await this.uploadFile({
        contentType: 'application/octet-stream',
        filePath: encryptedFilePath,
        key: encryptedKey,
        metadata: objectMetadata,
      })

      await this.uploadText({
        body: this.metadataSchema.toStore(metadata),
        contentType: 'application/json; charset=utf-8',
        key: metadataKey,
      })
    } catch (error) {
      await this.deleteObjects([metadataKey, encryptedKey]).catch(
        () => undefined
      )
      throw error
    }
  }

  /**
   * Lists only the keys of the backups, which is much cheaper than `list`.
   * The values are parsed from the object keys and not validated against the metadata.
   */
  public async listKeys(
    filter: Partial<Pick<TMeta, K>> = {}
  ): Promise<Pick<TMeta, K>[]> {
    const firstMissingIndex = this.keyFields.findIndex(
      (field) => filter[field] === undefined
    )

    const leadingFields =
      firstMissingIndex === -1
        ? this.keyFields
        : this.keyFields.slice(0, firstMissingIndex)

    const prefix = this.createPrefix(
      leadingFields.map((field) =>
        this.assertSafeSegment(String(filter[field]))
      )
    )

    const objectKeys = await this.listObjectKeys({
      prefix,
      suffix: `/${METADATA_FILE}`,
    })

    return objectKeys.flatMap((objectKey) => {
      const key = this.parseMetadataKey(objectKey)

      return key && this.matchesFilter(key, filter) ? [key] : []
    })
  }

  /** Lists the backups, newest first. Entries with broken metadata are skipped. */
  public async list(filter: Partial<Pick<TMeta, K>> = {}): Promise<TMeta[]> {
    const keys = await this.listKeys(filter)

    const backups = await runBatchesInSequence(
      keys,
      async (batch) => {
        const results = await Promise.all(
          batch.map((key) => this.get(key).catch(() => null))
        )

        return results.flatMap((backup) => (backup ? [backup] : []))
      },
      20
    )

    return backups.sort((left, right) =>
      right.createdAt.localeCompare(left.createdAt)
    )
  }

  public async get(key: Pick<TMeta, K>): Promise<TMeta | null> {
    const found = await this.find(key)

    return found?.metadata ?? null
  }

  public async download({
    key,
    outDir,
    fileName,
  }: {
    key: Pick<TMeta, K>
    outDir: string
    fileName: string
  }): Promise<{
    metadata: TMeta
    encryptedFilePath: string
  }> {
    const found = await this.find(key)

    if (!found) {
      throw new Error(`Backup not found in S3: ${this.describeKey(key)}`)
    }

    await mkdir(outDir, {
      mode: 0o700,
      recursive: true,
    })

    const encryptedFilePath = join(outDir, fileName)

    try {
      await this.downloadObjectToFile({
        key: this.createObjectKey(key, ENCRYPTED_FILE),
        outputFilePath: encryptedFilePath,
      })

      const downloadedMetadata = await this.downloadText(
        this.createObjectKey(key, METADATA_FILE)
      )

      if (downloadedMetadata !== found.rawMetadata) {
        throw new Error(
          `Backup metadata changed during download: ${this.describeKey(key)}`
        )
      }

      return {
        encryptedFilePath,
        metadata: found.metadata,
      }
    } catch (error) {
      await remove(encryptedFilePath).catch(() => undefined)

      throw error
    }
  }

  public async delete(keys: Pick<TMeta, K>[]): Promise<void> {
    await this.deleteObjects(
      keys.flatMap((key) => [
        this.createObjectKey(key, METADATA_FILE),
        this.createObjectKey(key, ENCRYPTED_FILE),
      ])
    )
  }

  // returns null when the backup does not exist or is incomplete
  private async find(
    key: Pick<TMeta, K>
  ): Promise<{ metadata: TMeta; rawMetadata: string } | null> {
    const metadataKey = this.createObjectKey(key, METADATA_FILE)

    try {
      const rawMetadata = await this.downloadText(metadataKey)

      let metadata: TMeta

      try {
        metadata = this.metadataSchema.fromStore(rawMetadata)
      } catch (error) {
        throw new Error(`Invalid backup metadata JSON: ${metadataKey}`, {
          cause: error,
        })
      }

      if (!this.matchesFilter(metadata, key)) {
        throw new Error(
          `Backup metadata does not match its S3 key: ${metadataKey}`
        )
      }

      if (
        !(await this.objectExists(this.createObjectKey(key, ENCRYPTED_FILE)))
      ) {
        return null
      }

      return { metadata, rawMetadata }
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return null
      }

      throw error
    }
  }

  private matchesFilter(
    candidate: Partial<Pick<TMeta, K>>,
    filter: Partial<Pick<TMeta, K>>
  ): boolean {
    return this.keyFields.every(
      (field) =>
        filter[field] === undefined ||
        String(candidate[field]) === String(filter[field])
    )
  }

  private describeKey(key: Pick<TMeta, K>): string {
    return this.keyFields
      .map((field) => `${field}=${String(key[field])}`)
      .join(', ')
  }

  private parseMetadataKey(objectKey: string): Pick<TMeta, K> | null {
    const rootPrefix = this.createPrefix([])

    if (!objectKey.startsWith(rootPrefix)) {
      return null
    }

    const parts = objectKey.slice(rootPrefix.length).split('/')

    if (
      parts.length !== this.keyFields.length + 1 ||
      parts[parts.length - 1] !== METADATA_FILE ||
      parts.some((part) => part.length === 0)
    ) {
      return null
    }

    return Object.fromEntries(
      this.keyFields.map((field, index) => [field, parts[index]])
    ) as Pick<TMeta, K>
  }

  private createPrefix(segments: string[]): string {
    return this.withConfiguredPrefix(
      `${[this.rootDir, ...segments].join('/')}/`
    )
  }

  private createObjectKey(
    key: Pick<TMeta, K>,
    fileName: typeof METADATA_FILE | typeof ENCRYPTED_FILE
  ): string {
    const segments = this.keyFields.map((field) =>
      this.assertSafeSegment(String(key[field]))
    )

    return `${this.createPrefix(segments)}${fileName}`
  }

  // key values end up in object keys, so they must not be able to escape their directory
  private assertSafeSegment(segment: string): string {
    if (
      segment.length === 0 ||
      segment === '.' ||
      segment === '..' ||
      segment.includes('/') ||
      segment.includes('\\')
    ) {
      throw new Error(`Invalid S3 key segment: ${segment}`)
    }

    return segment
  }

  private async uploadFile({
    key,
    filePath,
    contentType,
    metadata,
  }: {
    key: string
    filePath: string
    contentType: string
    metadata?: Record<string, string>
  }): Promise<void> {
    const stream = createReadStream(filePath)

    const upload = new Upload({
      client: this.client,
      leavePartsOnError: false,
      params: {
        Body: stream,
        Bucket: this.bucketName,
        ContentType: contentType,
        Key: key,
        Metadata: metadata,
      },
    })

    try {
      await upload.done()
    } catch (error) {
      stream.destroy()
      throw error
    }
  }

  private async uploadText({
    key,
    body,
    contentType,
  }: {
    key: string
    body: string
    contentType: string
  }): Promise<void> {
    const upload = new Upload({
      client: this.client,
      leavePartsOnError: false,
      params: {
        Body: body,
        Bucket: this.bucketName,
        ContentType: contentType,
        Key: key,
      },
    })

    await upload.done()
  }

  private async listObjectKeys({
    prefix,
    suffix,
  }: {
    prefix: string
    suffix: string
  }): Promise<string[]> {
    const keys: string[] = []
    let continuationToken: string | undefined

    do {
      const response = await this.client.send(
        new ListObjectsV2Command({
          Bucket: this.bucketName,
          ContinuationToken: continuationToken,
          Prefix: prefix,
        })
      )

      response.Contents?.forEach((object) => {
        if (object.Key?.endsWith(suffix)) {
          keys.push(object.Key)
        }
      })

      continuationToken = response.IsTruncated
        ? response.NextContinuationToken
        : undefined

      if (response.IsTruncated && !continuationToken) {
        throw new Error(
          'S3 returned a truncated object list without a continuation token.'
        )
      }
    } while (continuationToken)

    return keys
  }

  private async downloadText(key: string): Promise<string> {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      })
    )

    if (!response.Body) {
      throw new Error(`S3 object has no response body: ${key}`)
    }

    return response.Body.transformToString('utf-8')
  }

  private async downloadObjectToFile({
    key,
    outputFilePath,
  }: {
    key: string
    outputFilePath: string
  }): Promise<void> {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      })
    )

    if (!response.Body) {
      throw new Error(`S3 object has no response body: ${key}`)
    }

    const outputDirectory = join(outputFilePath, '..')

    await mkdir(outputDirectory, {
      mode: 0o700,
      recursive: true,
    })

    const temporaryFilePath = join(
      outputDirectory,
      `.${basename(outputFilePath)}.download-${randomUUID()}`
    )

    try {
      await pipeline(
        response.Body as NodeJS.ReadableStream,
        createWriteStream(temporaryFilePath, {
          flags: 'wx',
          mode: 0o600,
        })
      )

      await rename(temporaryFilePath, outputFilePath)
    } catch (error) {
      await remove(temporaryFilePath).catch(() => undefined)
      throw error
    }
  }

  private async objectExists(key: string): Promise<boolean> {
    try {
      const response = await this.client.send(
        new GetObjectCommand({
          Bucket: this.bucketName,
          Key: key,
          Range: 'bytes=0-0',
        })
      )

      if (response.Body) {
        await response.Body.transformToByteArray()
      }

      return true
    } catch (error) {
      if (this.isNotFoundError(error)) {
        return false
      }

      throw error
    }
  }

  private async deleteObjects(keys: string[]): Promise<void> {
    await runBatchesInSequence(
      [...new Set(keys)],
      async (batch) => {
        const response = await this.client.send(
          new DeleteObjectsCommand({
            Bucket: this.bucketName,
            Delete: {
              Objects: batch.map((key) => ({ Key: key })),
              Quiet: false,
            },
          })
        )

        if (response.Errors && response.Errors.length > 0) {
          const details = response.Errors.map((error) => {
            const key = error.Key ?? '<unknown>'
            const code = error.Code ?? '<unknown>'
            const message = error.Message ?? '<no message>'

            return `${key}: ${code}: ${message}`
          }).join('; ')

          throw new Error(`Failed to delete one or more S3 objects: ${details}`)
        }
      },
      1_000
    )
  }

  private withConfiguredPrefix(key: string): string {
    return this.keyPrefix.length > 0 ? `${this.keyPrefix}/${key}` : key
  }

  private normalizeOptionalPrefix(prefix: string | undefined): string {
    if (!prefix) {
      return ''
    }

    const normalized = prefix.replace(/^\/+|\/+$/g, '')

    if (
      normalized.length === 0 ||
      normalized.includes('\\') ||
      normalized
        .split('/')
        .some(
          (segment) =>
            segment.length === 0 || segment === '.' || segment === '..'
        )
    ) {
      throw new Error('Invalid S3 key prefix.')
    }

    return normalized
  }

  private isNotFoundError(error: unknown): boolean {
    if (!(error instanceof S3ServiceException)) {
      return false
    }

    return (
      error.name === 'NoSuchKey' ||
      error.name === 'NotFound' ||
      error.$metadata.httpStatusCode === 404
    )
  }

  public [Symbol.dispose]() {
    this.destroy()
  }
}
