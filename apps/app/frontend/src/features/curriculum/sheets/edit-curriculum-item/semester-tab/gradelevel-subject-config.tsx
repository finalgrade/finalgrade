import type { CalculationSetting } from '@repo/api/library/entites/calculation-settings/calculation-settings.js'
import {
  BILINGUAL_LANGUAGES,
  type Bilingual,
} from '@repo/api/library/entites/subject-semester/bilingual.js'
import type { CalculationScope } from '@repo/api/library/entites/subject-semester/subject-semester.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { TextDialog } from '@repo/ui/components/forms/inputs/text-dialog.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { PiNotePencil } from 'react-icons/pi'
import { useCalculationSettingList } from '@/api/queries.js'
import { DocumentCommentInfo } from '@/components/forms/app-fields/document-comment.jsx'
import { withForm } from '../../../../../components/forms/form.js'
import { curriculumFormOpts } from './shared-form.js'

const CALCULATION_SCOPE_OPTIONS: Array<{
  value: CalculationScope
  label: string
}> = [
  { label: 'Gesamtes Schuljahr', value: 'year' },
  { label: 'Einzelnes Halbjahr', value: 'semester' },
]

const BILINGUAL_OPTIONS = Object.entries(BILINGUAL_LANGUAGES).map(
  ([value, label]) => ({
    label,
    value,
  })
)

// the settings of one subject in one grade level
export const SubjectGradeLevelRow = withForm({
  ...curriculumFormOpts,
  props: {
    gradeLevel: 0,
    gradeLevelIndex: 0,
    subjectIndex: 0,
    trackIndex: 0,
  },
  render: ({ form, gradeLevel, gradeLevelIndex, subjectIndex, trackIndex }) => {
    const { data: calculationSettings = [] } = useCalculationSettingList()

    const path =
      `educationTracks[${trackIndex}].subjects[${subjectIndex}].gradeLevels[${gradeLevelIndex}]` as const

    return (
      <>
        <td className="px-3 py-2 font-medium text-gray-700">{gradeLevel}</td>

        <td className="px-3 py-2">
          <form.Field name={`${path}.calculationScope`}>
            {(field) => (
              <SelectInput
                placeholder="Berechnung"
                options={CALCULATION_SCOPE_OPTIONS}
                value={field.state.value || ''}
                onChange={([v]) => field.setValue(v as CalculationScope)}
                required
              />
            )}
          </form.Field>
        </td>

        <td className="px-3 py-2">
          <form.Field name={`${path}.calculationSettingsId`}>
            {(field) => (
              <SelectInput
                placeholder="Notenberechnung"
                options={calculationSettings.map((setting) => ({
                  label: setting.displayName,
                  value: setting.id,
                }))}
                value={field.state.value || ''}
                onChange={([value]) =>
                  field.setValue(value as CalculationSetting['id'])
                }
                required
              />
            )}
          </form.Field>
        </td>

        <td>
          <form.AppField name={`${path}.graded`}>
            {(field) => <field.Switch />}
          </form.AppField>
        </td>

        <td>
          <form.Field name={`${path}.bilingual`}>
            {(field) => (
              <SelectInput
                placeholder="Sprache"
                options={BILINGUAL_OPTIONS}
                value={field.state.value || ''}
                onChange={([v]) => field.setValue((v as Bilingual) || null)}
              />
            )}
          </form.Field>
        </td>

        <td>
          <form.AppField name={`${path}.examEnabled`}>
            {(field) => <field.Switch />}
          </form.AppField>
        </td>

        <td className="flex justify-center px-3 py-2">
          <form.AppField name={`${path}.reportComment`}>
            {(field) => (
              <TextDialog
                title={`Klassenstufe ${gradeLevel}`}
                subtitle="Zeugniskommentar"
                value={field.state.value || ''}
                onChange={(value) => field.setValue(value as DocumentText)}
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
      </>
    )
  },
})
