export class UnsupportedSchemaVersionError extends Error {
  public readonly storedVersion: string
  public readonly currentVersion: string

  public constructor(storedVersion: string, currentVersion: string) {
    super(
      `Schema version ${storedVersion} is not supported. ` +
        `The current schema version is ${currentVersion}.`
    )

    this.name = 'UnsupportedSchemaVersionError'
    this.storedVersion = storedVersion
    this.currentVersion = currentVersion
  }
}

export class SchemaMigrationError extends Error {
  public readonly fromVersion: string
  public readonly toVersion: string

  public constructor(
    fromVersion: string,
    toVersion: string,
    options?: ErrorOptions
  ) {
    super(
      `Data migration from schema version ${fromVersion} ` +
        `to version ${toVersion} failed.`,
      options
    )

    this.name = 'SchemaMigrationError'
    this.fromVersion = fromVersion
    this.toVersion = toVersion
  }
}
