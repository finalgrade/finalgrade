import z, { prettifyError } from 'zod'
import {
  SchemaMigrationError,
  UnsupportedSchemaVersionError,
} from './errors.js'

/** all schemas of a VersionedSchema, keyed by their version name */
type SchemaMap = Record<string, z.ZodType>

type RuntimeVersion = {
  name: string
  schema: z.ZodType
  migrateToNext?: (data: unknown) => unknown
}

const StoredDataSchema = z
  .object({
    data: z.unknown(),
    schemaVersion: z.string(),
  })
  .strict()

/**
 * TName: name of the current (latest) version
 * TSchema: schema of the current version
 * TSchemas: map of version name -> schema for all versions
 */
export class VersionedSchema<
  TName extends string,
  TSchema extends z.ZodType,
  TSchemas extends SchemaMap = Record<TName, TSchema>,
> {
  private versions: RuntimeVersion[]

  public constructor(initialName: TName, initialSchema: TSchema) {
    this.versions = [{ name: initialName, schema: initialSchema }]
  }

  private get currentVersion(): RuntimeVersion {
    // the constructor guarantees at least one version
    return this.versions[this.versions.length - 1] as RuntimeVersion
  }

  public get currentSchema(): TSchema {
    return this.currentVersion.schema as TSchema
  }

  public getSchema<TVersion extends keyof TSchemas & string>(
    version: TVersion
  ): TSchemas[TVersion] {
    const found = this.versions.find((entry) => entry.name === version)

    if (!found) {
      throw new UnsupportedSchemaVersionError(version, this.currentVersion.name)
    }

    return found.schema as TSchemas[TVersion]
  }

  /**
   * adds a new schema version together with the migration from the current version.
   * Versions can only be migrated up, never back.
   */
  public addVersion<TNextName extends string, TNextSchema extends z.ZodType>(
    nextName: TNextName,
    nextSchema: TNextSchema,
    migrate: (oldData: z.output<TSchema>) => z.input<TNextSchema>
  ): VersionedSchema<
    TNextName,
    TNextSchema,
    TSchemas & Record<TNextName, TNextSchema>
  > {
    if (this.versions.some((entry) => entry.name === nextName)) {
      throw new Error(`Schema version ${nextName} already exists.`)
    }

    const current = this.currentVersion

    const next = new VersionedSchema<
      TNextName,
      TNextSchema,
      TSchemas & Record<TNextName, TNextSchema>
    >(nextName, nextSchema)

    next.versions = [
      ...this.versions.slice(0, -1),
      {
        ...current,
        migrateToNext: (data: unknown): unknown => {
          const migratedData = migrate(this.currentSchema.parse(data))

          /*
           * the result is validated here.
           * This allows for a direct association of an error with the corresponding migration step.
           */
          return nextSchema.parse(migratedData)
        },
      },
      ...next.versions,
    ]

    return next
  }

  /**
   * reads stored data, validates its version and
   * migrates it step by step to the latest schema version.
   */
  public fromStore(input: string): z.output<TSchema> {
    const json = z
      .string()
      .transform((str) => JSON.parse(str.trim()))
      .safeParse(input)

    if (!json.success) {
      throw new Error(`Failed to parse JSON. ${prettifyError(json.error)}`)
    }

    const storedData = StoredDataSchema.parse(json.data)

    const storedIndex = this.versions.findIndex(
      (entry) => entry.name === storedData.schemaVersion
    )

    if (storedIndex === -1) {
      throw new UnsupportedSchemaVersionError(
        storedData.schemaVersion,
        this.currentVersion.name
      )
    }

    let data: unknown = this.versions[storedIndex]?.schema.parse(
      storedData.data
    )

    for (
      let index = storedIndex;
      index < this.versions.length - 1;
      index += 1
    ) {
      const from = this.versions[index] as RuntimeVersion
      const to = this.versions[index + 1] as RuntimeVersion

      try {
        if (!from.migrateToNext) {
          throw new Error(
            `Migration for schema version ${from.name} is missing.`
          )
        }

        data = from.migrateToNext(data)
      } catch (error) {
        throw new SchemaMigrationError(from.name, to.name, { cause: error })
      }
    }

    return this.currentSchema.parse(data)
  }

  /**
   * converts current data to the storable format including schema version.
   */
  public toStore(
    input: z.output<TSchema>,
    format: 'readable' | 'compact' = 'compact'
  ): string {
    const result = {
      data: this.currentSchema.parse(input),
      schemaVersion: this.currentVersion.name,
    }

    if (format === 'compact') {
      return JSON.stringify(result)
    }

    return JSON.stringify(result, null, 2)
  }
}

/** use this to accept any VersionedSchema whose current schema is of type T */
export type AnyVersionedSchema<T extends z.ZodType = z.ZodType> =
  VersionedSchema<string, T, SchemaMap>
