import type { GroupingMode } from '@repo/api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import {
  SUBJECT_AREAS,
  type SubjectArea,
  SubjectAreaSchema,
} from '@repo/api/library/entites/curriculum-item-semester/subject-area.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.jsx'
import { TextDialog } from '@repo/ui/components/forms/inputs/text-dialog.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { tw } from '@repo/ui/lib/tw.js'
import { useSelector } from '@tanstack/react-form'
import { PiNotePencil } from 'react-icons/pi'
import { DocumentCommentInfo } from '@/components/forms/app-fields/document-comment.jsx'
import {
  MultipleGradeLevelField,
  useGradeLevelRange,
} from '@/components/forms/fields/gradelevels.jsx'
import { withForm } from '../../../../../components/forms/form.js'
import { curriculumFormOpts } from './shared-form.js'
import { SubjectForm } from './subject-form.js'

const groupingModeOptions: Array<{
  value: GroupingMode
  label: string
}> = [
    { label: 'Klasse', value: 'class' },
    { label: 'Kurs', value: 'group' },
  ]

const SUBJECT_AREA_SHORTS: Record<SubjectArea, string> = {
  LANGUAGE_ART: 'Sprache',
  NONE: 'kein',
  SOCIAL: 'Gesellschaft',
  STEM: 'Naturwissenschaft',
}

const SUBJECT_AREA_OPTIONS = Object.entries(SUBJECT_AREAS).map(
  ([value, label]) => ({
    description: label,
    label: SUBJECT_AREA_SHORTS[value as SubjectArea],
    value: value as SubjectArea,
  })
)

// the curriculum item settings and its subjects of one education track
export const EducationTrackForm = withForm({
  ...curriculumFormOpts,
  props: {
    educationTrack: 'PRIMARY' as EducationTrack,
  },
  render: ({ form, educationTrack }) => {
    const trackIndex = useSelector(form.store, (state) =>
      state.values.educationTracks.findIndex(
        (track) => track.educationTrack === educationTrack
      )
    )

    const path = `educationTracks[${trackIndex}]` as const

    const { gradeLevels } = useGradeLevelRange()

    const subjects = useSelector(form.store, (state) =>
      (state.values.educationTracks[trackIndex]?.subjects ?? []).map(
        (subject, index) => ({ index, subjectId: subject.subjectId })
      )
    )

    const offeredGradeLevels = useSelector(form.store, (state) => {
      return (
        state.values.educationTracks[trackIndex]?.gradeLevels
          .filter((g) => g.active && gradeLevels.includes(g.gradeLevel))
          .map((g) => g.gradeLevel) ?? []
      )
    })

    return (
      <div className="space-y-6">
        <MultipleGradeLevelField
          value={offeredGradeLevels}
          label="Klassenstufen"
          description="die Klassenstufen, in denen dieses Fach in diesem Schuljahr unterrichtet wird"
          id={`educationTracks[${trackIndex}].gradeLevels`}
          orientation="horizontal"
          onChange={(nextGradeLevels) => {
            form.setFieldValue(
              `educationTracks[${trackIndex}].gradeLevels`,
              (prev) => {
                return prev.map((gradeLevel) => {
                  return {
                    ...gradeLevel,
                    active: nextGradeLevels.includes(gradeLevel.gradeLevel),
                  }
                })
              }
            )
          }}
        />

        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse overflow-scroll text-sm">
            <caption className="sr-only">
              Einstellungen des Curriculum-Items je Klassenstufe
            </caption>
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Stufe</th>
                <th className="px-3 py-2 text-left font-medium">Pflicht</th>
                <th className="px-3 py-2 text-left font-medium">Hauptfach</th>
                <th className="px-3 py-2 text-left font-medium">
                  Aufgabenfeld
                </th>
                <th className="px-3 py-2 text-left font-medium">Gruppe</th>
                <th className="px-3 py-2 text-left font-medium">Kommentar</th>
              </tr>
            </thead>
            <tbody>
              {gradeLevels.map((gradeLevel, index) => (
                <tr
                  key={gradeLevel}
                  className={tw(
                    'border-t border-gray-100',
                    index % 2 === 1 && 'bg-gray-50/40',
                    !offeredGradeLevels.includes(gradeLevel) && 'hidden'
                  )}
                >
                  <td className="px-3 py-2 font-medium text-gray-700">
                    {gradeLevel}
                  </td>
                  <td>
                    <form.AppField
                      name={`${path}.gradeLevels[${index}].isMandatory`}
                    >
                      {(field) => <field.Switch />}
                    </form.AppField>
                  </td>
                  <td>
                    <form.Field name={`${path}.gradeLevels[${index}].category`}>
                      {(field) => (
                        <Switch
                          value={field.state.value === 'major'}
                          onChange={(checked) =>
                            field.setValue(checked ? 'major' : 'minor')
                          }
                        />
                      )}
                    </form.Field>
                  </td>
                  <td>
                    <form.Field
                      name={`${path}.gradeLevels[${index}].subjectArea`}
                    >
                      {(field) => (
                        <SelectInput
                          placeholder="Aufgabenfeld"
                          required
                          value={field.state.value}
                          onChange={([next]) =>
                            field.setValue(SubjectAreaSchema.parse(next))
                          }
                          options={SUBJECT_AREA_OPTIONS}
                        />
                      )}
                    </form.Field>
                  </td>
                  <td className="px-3 py-2">
                    <form.Field
                      name={`${path}.gradeLevels[${index}].groupingMode`}
                    >
                      {(field) => (
                        <SelectInput
                          placeholder="Grouping Mode"
                          value={field.state.value || ''}
                          onChange={([v]) => field.setValue(v as GroupingMode)}
                          options={groupingModeOptions}
                          required
                        />
                      )}
                    </form.Field>
                  </td>

                  <td className="flex justify-center px-3 py-2">
                    <form.AppField
                      name={`${path}.gradeLevels[${index}].reportComment`}
                    >
                      {(field) => (
                        <TextDialog
                          title={`Klassenstufe ${gradeLevel}`}
                          subtitle="Zeugniskommentar"
                          value={field.state.value || ''}
                          onChange={(value) =>
                            field.setValue(value as DocumentText)
                          }
                          info={<DocumentCommentInfo />}
                        >
                          <IconButton
                            label={`Klassenstufe ${gradeLevel} Zeugniskommentar bearbeiten`}
                          >
                            <PiNotePencil />
                          </IconButton>
                        </TextDialog>
                      )}
                    </form.AppField>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          {subjects.map(({ index, subjectId }) => (
            <SubjectForm
              key={subjectId}
              form={form}
              subjectIndex={index}
              trackIndex={trackIndex}
            />
          ))}
        </div>
      </div>
    )
  },
})
