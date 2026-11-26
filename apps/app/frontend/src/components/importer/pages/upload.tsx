import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import {
  ImporterAlloweddMimeTypeSchema,
  type ParseImporterFileInput,
} from '@repo/api/library/services/import/dto/input.js'
import { SelectField } from '@repo/ui/components/forms/fields/select.jsx'
import { FileUploadDropzone } from '@repo/ui/components/forms/inputs/file-upload.js'
import { type FC, useMemo, useState } from 'react'
import { trpc } from '@/api/adapters/trpc.js'
import { useSettings } from '@/api/db/settings.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import { Content } from '../parts/content.jsx'
import { Heading } from '../parts/header.jsx'
import {
  useImporterStore,
  useSetImporterData,
  useUpdateUploadState,
} from '../store/store.jsx'

export type ImporterUploadProps = {
  children?: React.ReactNode
}

export const Upload: FC<ImporterUploadProps> = () => {
  const uploadState = useImporterStore((state) => state.meta.uploadStep)
  const activeSchoolYear = useActiveSchoolYear()
  const setImporterData = useSetImporterData()
  const updateUploadState = useUpdateUploadState()
  const settings = useSettings()
  const [selectedEducationTrackFallback, setSelectedEducationTrackFallback] =
    useState<EducationTrack | null>(null)

  const educationTracks = useMemo(
    () => settings?.educationTracks ?? [],
    [settings]
  )

  const eductionTrackFallback = useMemo(
    () =>
      selectedEducationTrackFallback &&
      educationTracks.includes(selectedEducationTrackFallback)
        ? selectedEducationTrackFallback
        : educationTracks[0],
    [educationTracks, selectedEducationTrackFallback]
  )

  if (uploadState === 'done') {
    return null
  }

  return (
    <Content>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Upload</Heading.Title>
            <Heading.Description>
              Lade eine Datei hoch, um den Importer zu starten.
            </Heading.Description>
          </div>
        </Heading.Items>
      </Heading.Root>

      <div className="mt-6">
        {educationTracks.length > 1 && (
          <div className="mb-4">
            <SelectField
              id="import-education-track"
              label="Standard-Bildungsgang"
              description="Standard-Bildungsgang für fehlende Angaben"
              placeholder="Bildungsgang auswählen"
              options={educationTracks.map((track) => ({
                label: EDUCATION_TRACK_DISPLAY_NAMES[track],
                value: track,
              }))}
              value={eductionTrackFallback}
              onChange={([value]) => {
                const track = educationTracks.find((item) => item === value)
                if (track) {
                  setSelectedEducationTrackFallback(track)
                }
              }}
              required
            />
          </div>
        )}
        {!eductionTrackFallback && (
          <div className="mb-4 text-red-600">
            Die Bildungsgänge der Schule sind noch nicht verfügbar.
          </div>
        )}

        {uploadState === 'error' && (
          <div className="mb-4 text-red-600">
            Fehler beim Hochladen der Datei. Bitte erneut versuchen.
          </div>
        )}

        <FileUploadDropzone
          maxFiles={1}
          accept={ImporterAlloweddMimeTypeSchema.options}
          onFileAccept={({ files }) => {
            const file = files[0]
            if (!file || !eductionTrackFallback) {
              return
            }

            updateUploadState('uploading')

            const uploadData: ParseImporterFileInput = {
              file,
              schoolYearId: activeSchoolYear.schoolYearId,
              type: 'indiware',
            }

            const formData = new FormData()

            Object.keys(uploadData).forEach((key) => {
              formData.append(key, (uploadData as any)[key])
            })

            trpc.importer.upload
              .mutate(formData)
              .then((data) => {
                return setImporterData({
                  fallbacks: {
                    educationTrack: eductionTrackFallback,
                  },
                  importData: data,
                  schoolYearId: activeSchoolYear.schoolYearId,
                })
              })
              .catch(() => {
                updateUploadState('error')
              })
          }}
          isUploading={uploadState === 'uploading'}
        />
      </div>
    </Content>
  )
}
