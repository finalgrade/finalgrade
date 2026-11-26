import { last } from 'lodash-es'
import { tryCatch } from '../helper/try-catch.js'
import { type CalVer, CalVerSchema, isNewerCalVer } from '../schema/cal-ver.js'

type MigrationFn<T = unknown> = (data: T) => Promise<void>

export class Migrator<T = unknown> {
  private migrations: Array<{
    version: CalVer
    fn: MigrationFn<T>
  }>

  public constructor() {
    this.migrations = []
  }

  public addVersion(version: string, fn: MigrationFn<T>): Migrator<T> {
    const calVer = CalVerSchema.safeParse(version)
    if (calVer.success === false) {
      throw new Error(`Invalid version format: ${version}`)
    }

    if (this.migrations.some((m) => m.version === calVer.data)) {
      throw new Error(`Migration for version ${version} already exists.`)
    }

    this.migrations.push({ fn, version: calVer.data })
    return this
  }

  public async run({
    getCurrentVersion,
    setCurrentVersion,
    ctx,
  }: {
    getCurrentVersion: () => Promise<CalVer | null>
    setCurrentVersion: (version: CalVer) => Promise<void>
    ctx: T
  }): Promise<void> {
    const currentVersion = CalVerSchema.nullable().parse(
      await getCurrentVersion()
    )

    for (const [index, migration] of this.migrations.entries()) {
      const currVersion =
        currentVersion || (index === 0 ? ('0.0.0' as CalVer) : null)

      if (!currVersion) {
        throw new Error('Current version not found.')
      }

      if (isNewerCalVer(migration.version, currVersion)) {
        try {
          await migration.fn(ctx)
          await setCurrentVersion(migration.version)
        } catch (error) {
          throw new Error(`Migration to version ${migration.version} failed.`, {
            cause: error,
          })
        }
      }
    }

    // check if last version matched
    const lastMigrationVersion = last(this.migrations)?.version

    if (!lastMigrationVersion) {
      throw new Error('No migrations found.')
    }

    const currentVersionAfterMigration = await tryCatch(getCurrentVersion)

    if (
      !currentVersionAfterMigration.value ||
      currentVersionAfterMigration.value !== lastMigrationVersion
    ) {
      throw new Error(
        `Migration to version ${lastMigrationVersion} did not update the current version.`
      )
    }
  }
}
