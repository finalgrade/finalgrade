import { readFile, stat, writeFile } from 'node:fs/promises'
import { move, remove } from 'fs-extra/esm'
import PQueue from 'p-queue'
import { isFunction } from 'remeda'
import { prettifyError, type ZodError, type z } from 'zod'
import { tryCatch } from '../browser.js'
import type { AnyVersionedSchema } from '../versioned-schema/index.js'

export interface ConfigFileOptions<T extends z.ZodType> {
  filePath: string
  schema: AnyVersionedSchema<T>
}

export class ConfigFile<T extends z.ZodType> {
  protected schema: AnyVersionedSchema<T>

  protected filePath: string

  private readonly queue = new PQueue({
    concurrency: 1,
  })

  public constructor(params: ConfigFileOptions<T>) {
    this.filePath = params.filePath
    this.schema = params.schema
  }

  private async load(): Promise<z.infer<T> | null> {
    const fileStat = await stat(this.filePath).catch(() => null)

    if (fileStat === null || !fileStat.isFile()) {
      return null
    }

    const fileContent = await readFile(this.filePath, {
      encoding: 'utf-8',
    })

    if (!fileContent.trim()) {
      return null
    }

    const parsedData = await tryCatch(() => this.schema.fromStore(fileContent))

    if (parsedData.error) {
      throw new Error(
        `Failed to parse file ${this.filePath}. ${'\n'}${prettifyError(parsedData.error as ZodError)}`
      )
    }

    return parsedData.value
  }

  public async read(): Promise<z.infer<T> | null> {
    return this.queue.add(() => this.load())
  }

  public async write(
    data: z.infer<T> | ((prev: z.infer<T> | null) => z.infer<T>)
  ): Promise<z.infer<T>> {
    return this.queue.add(async () => {
      const nextData = isFunction(data) ? data(await this.load()) : data

      const parsedData = await tryCatch(() => this.schema.toStore(nextData))

      if (parsedData.error) {
        throw new Error(
          `Failed to parse data for file ${this.filePath}.${'\n'}${prettifyError(parsedData.error as ZodError)}`
        )
      }

      const tempFilePath = `${this.filePath}.tmp`

      await writeFile(tempFilePath, parsedData.value)

      await move(tempFilePath, this.filePath, { overwrite: true })

      return this.schema.fromStore(parsedData.value)
    })
  }

  public async delete(): Promise<void> {
    return this.queue.add(async () => {
      await remove(this.filePath)
    })
  }
}
