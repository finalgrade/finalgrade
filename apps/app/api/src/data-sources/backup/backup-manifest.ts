import {
  type CalVer,
  CalVerSchema,
  FileNameSchema,
  isNewerCalVer,
  VersionedSchema,
} from '@repo/utils'
import z from 'zod'

export const BACKUP_MANIFEST_FILE_NAME = 'manifest.json'

export const BackupArchiveManifestSchema = new VersionedSchema(
  'v1',
  z.object({
    appVersion: CalVerSchema,
    createdAt: z.iso.datetime(),
    databaseFileName: FileNameSchema,
    schoolId: z.string().min(1),
  })
)

export type BackupArchiveManifest = z.infer<
  typeof BackupArchiveManifestSchema.currentSchema
>

export const validateBackupManifest = (
  manifest: string,
  expected: {
    appVersion: CalVer
    schoolId: string
  }
): BackupArchiveManifest => {
  const parsed = BackupArchiveManifestSchema.fromStore(manifest)

  const mismatches: string[] = []

  if (isNewerCalVer(parsed.appVersion, expected.appVersion)) {
    mismatches.push(
      `appVersion: version of backup ${parsed.appVersion} is newer than expected ${expected.appVersion}`
    )
  }

  if (parsed.schoolId !== expected.schoolId) {
    mismatches.push(
      `schoolId: expected ${expected.schoolId}, got ${parsed.schoolId}`
    )
  }

  if (mismatches.length > 0) {
    throw new Error(
      `Backup manifest validation failed: ${mismatches.join('; ')}`
    )
  }

  return parsed
}
