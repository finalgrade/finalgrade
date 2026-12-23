import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { deprecated_createSemesterDisplayName } from '@repo/api/library/entites/semester/helper/semester-displayname.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import type { UpsertSemesterInput } from '@repo/api/library/services/semesters/dto/input.js'
import { DecentMenu } from '@repo/ui/components/decent-menu.jsx'
import { DatePickerField } from '@repo/ui/components/forms/fields/date-picker.jsx'
import { TextField } from '@repo/ui/components/forms/fields/text.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { PopoverList } from '@repo/ui/components/popover-list.jsx'
import { tw } from '@repo/ui/lib/tw.js'
import { produce } from 'immer'
import { type FC, useMemo, useState } from 'react'
import { PiPlus, PiX } from 'react-icons/pi'
import { useSemester } from '@/api/queries.jsx'
import { useCreateGradeLevelRange } from '../fields/gradelevels.js'

export interface SemesterConfigValue {
  displayName: string
  startsAt: string | null
  endsAt: string | null
  dateOfReportIssue: string | null
}

export interface SemesterConfigInputProps {
  id: string
  semesterIndex: number
  value: SemesterConfigValue
  onChange: (value: SemesterConfigValue) => void
  required: boolean
}

export const SemesterConfigInput: FC<SemesterConfigInputProps> = ({
  id,
  semesterIndex,
  value,
  onChange,
  required,
}) => {
  return (
    <div className="flex gap-4">
      <div>
        <TextField
          id={`${id}-name`}
          label="Name"
          value={value.displayName}
          onChange={(nextValue) =>
            onChange({ ...value, displayName: nextValue })
          }
          placeholder={deprecated_createSemesterDisplayName(semesterIndex)}
          required={required}
        />
      </div>
      <div>
        <DatePickerField
          id={`${id}-start`}
          label="Beginn"
          value={value.startsAt}
          onChange={(nextValue) => onChange({ ...value, startsAt: nextValue })}
          max={value.endsAt || undefined}
          required={required}
        />
      </div>
      <div>
        <DatePickerField
          id={`${id}-end`}
          label="Ende"
          value={value.endsAt}
          onChange={(nextValue) => onChange({ ...value, endsAt: nextValue })}
          min={value.startsAt || undefined}
          required={required}
        />
      </div>
      <div>
        <DatePickerField
          id={`${id}-date-of-report-issue`}
          label="Zeugnisausgabe"
          value={value.dateOfReportIssue}
          min={value.startsAt || undefined}
          max={value.endsAt || undefined}
          onChange={(nextValue) =>
            onChange({ ...value, dateOfReportIssue: nextValue })
          }
          required={required}
        />
      </div>
    </div>
  )
}

export interface SemesterInputValue {
  id: Semester['id']
  dateOfReportIssue: string | null
  displayName: string
  gradeLevelConfigByTrack: UpsertSemesterInput['gradeLevelConfigByTrack']
  startsAt: string | null
  endsAt: string | null
  existing: boolean
  index: number
}

export interface SingleSemesterInputProps {
  value: SemesterInputValue
  onChange: (value: SemesterInputValue) => void
  className?: string
}

export const SingleSemesterInput: FC<SingleSemesterInputProps> = ({
  value,
  onChange,
  className,
}) => {
  const { data: semester } = useSemester(value.id)

  const gradeLevels = useCreateGradeLevelRange(
    semester?.settings.minGradeLevel,
    semester?.settings.maxGradeLevel
  )

  const educationTracks = semester?.settings.educationTracks ?? []

  const [selectedTrack, setSelectedTrack] = useState<EducationTrack | null>(
    null
  )

  const activeTrack =
    selectedTrack && educationTracks.includes(selectedTrack)
      ? selectedTrack
      : educationTracks[0]

  const gradeLevelConfig = activeTrack
    ? value.gradeLevelConfigByTrack[activeTrack]
    : undefined

  const unusedGradeLevels = useMemo(() => {
    const usedGradeLevels = Object.keys(gradeLevelConfig ?? {}).map(Number)
    return gradeLevels.filter(
      (gradeLevel) => !usedGradeLevels.includes(gradeLevel)
    )
  }, [gradeLevelConfig, gradeLevels])

  return (
    <div className={tw('', className)}>
      <SemesterConfigInput
        id={`${value.id}-default`}
        semesterIndex={value.index}
        value={{
          dateOfReportIssue: value.dateOfReportIssue,
          displayName: value.displayName,
          endsAt: value.endsAt,
          startsAt: value.startsAt,
        }}
        onChange={(nextValue) => {
          const nextSemester = { ...value, ...nextValue }

          onChange(nextSemester)
        }}
        required
      />

      {activeTrack && (
        <DecentMenu.Root
          className="mt-8"
          value={activeTrack}
          onValueChange={(val) => {
            const track = educationTracks.find((t) => t === val)
            if (track) {
              setSelectedTrack(track)
            }
          }}
        >
          <DecentMenu.List
            aria-label="Bildungsgang"
            className={educationTracks.length > 1 ? 'mb-4' : 'hidden'}
          >
            {educationTracks.map((educationTrack) => (
              <DecentMenu.Trigger key={educationTrack} value={educationTrack}>
                {EDUCATION_TRACK_DISPLAY_NAMES[educationTrack]}
              </DecentMenu.Trigger>
            ))}
          </DecentMenu.List>
          {educationTracks.map((track) => (
            <DecentMenu.Content key={track} value={track} className="space-y-4">
              {track === activeTrack && (
                <>
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-500">
                      Konfiguration pro Jahrgangsstufe (optional)
                    </h4>

                    <PopoverList.Root>
                      <PopoverList.Trigger label="Klassenstufen-Einstellungen">
                        <PiPlus />
                      </PopoverList.Trigger>

                      <PopoverList.Content>
                        {unusedGradeLevels.length === 0 && (
                          <PopoverList.Empty>
                            Keine weiteren Klassenstufen verfügbar
                          </PopoverList.Empty>
                        )}

                        {unusedGradeLevels.map((gradeLevel) => {
                          return (
                            <PopoverList.Item
                              key={`gradelevel-${gradeLevel}`}
                              onClick={() => {
                                const nextSemester = produce(value, (draft) => {
                                  if (
                                    !draft.gradeLevelConfigByTrack[activeTrack]
                                  ) {
                                    draft.gradeLevelConfigByTrack[activeTrack] =
                                      {}
                                  }

                                  draft.gradeLevelConfigByTrack[activeTrack][
                                    gradeLevel
                                  ] = {
                                    overrides: {
                                      dateOfReportIssue: null,
                                      displayName: null,
                                      endsAt: null,
                                      startsAt: null,
                                    },
                                  }
                                })
                                onChange(nextSemester)
                              }}
                            >
                              {gradeLevel.toString().padStart(2, '0')}
                            </PopoverList.Item>
                          )
                        })}
                      </PopoverList.Content>
                    </PopoverList.Root>
                  </div>

                  {Object.keys(gradeLevelConfig ?? {}).length === 0 && (
                    <p className="text-center text-gray-500">
                      Keine Klassenstufen konfiguriert
                    </p>
                  )}

                  <ul className="space-y-4">
                    {Object.entries(gradeLevelConfig ?? {}).map(
                      ([key, config]) => {
                        const gradeLevel = Number(key) as GradeLevel

                        return (
                          <li
                            key={gradeLevel}
                            className="mt-2 flex items-end gap-4"
                          >
                            <div className="mb-1 flex size-8 items-center justify-center rounded-sm bg-gray-100 text-sm font-medium text-gray-700">
                              {gradeLevel.toString().padStart(2, '0')}
                            </div>

                            <SemesterConfigInput
                              id={`${value.id}-${activeTrack}-gradelevel-${gradeLevel}`}
                              semesterIndex={value.index}
                              value={{
                                dateOfReportIssue:
                                  config?.overrides?.dateOfReportIssue || null,
                                displayName:
                                  config?.overrides?.displayName || '',
                                endsAt: config?.overrides?.endsAt || null,
                                startsAt: config?.overrides?.startsAt || null,
                              }}
                              onChange={(nextValue) => {
                                const nextSemester = produce(value, (draft) => {
                                  if (
                                    !draft.gradeLevelConfigByTrack[activeTrack]
                                  ) {
                                    draft.gradeLevelConfigByTrack[activeTrack] =
                                      {}
                                  }

                                  draft.gradeLevelConfigByTrack[activeTrack][
                                    gradeLevel
                                  ] = {
                                    overrides: {
                                      dateOfReportIssue:
                                        nextValue.dateOfReportIssue || null,
                                      displayName:
                                        nextValue.displayName || null,
                                      endsAt: nextValue.endsAt,
                                      startsAt: nextValue.startsAt,
                                    },
                                  }
                                })
                                onChange(nextSemester)
                              }}
                              required={false}
                            />

                            <div className="mb-1">
                              <IconButton
                                label="entfernen"
                                variant="decent"
                                colorMode="gray"
                                onClick={() => {
                                  const nextSemester = produce(
                                    value,
                                    (draft) => {
                                      const trackConfig =
                                        draft.gradeLevelConfigByTrack[
                                          activeTrack
                                        ]
                                      if (trackConfig) {
                                        delete trackConfig[gradeLevel]
                                      }
                                    }
                                  )
                                  onChange(nextSemester)
                                }}
                              >
                                <PiX />
                              </IconButton>
                            </div>
                          </li>
                        )
                      }
                    )}
                  </ul>
                </>
              )}
            </DecentMenu.Content>
          ))}
        </DecentMenu.Root>
      )}
    </div>
  )
}
