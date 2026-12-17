import { tw } from '@repo/ui/lib/tw.js'
import { useSelector } from '@tanstack/react-form'
import { PiCaretDown } from 'react-icons/pi'
import { withForm } from '../../../../../components/forms/form.js'
import { SubjectGradeLevelRow } from './gradelevel-subject-config.js'
import { curriculumFormOpts } from './shared-form.js'

// one subject of the curriculum item in one education track
export const SubjectForm = withForm({
  ...curriculumFormOpts,
  props: {
    subjectIndex: 0,
    trackIndex: 0,
  },
  render: ({ form, subjectIndex, trackIndex }) => {
    const path =
      `educationTracks[${trackIndex}].subjects[${subjectIndex}]` as const

    const subjectDisplayName = useSelector(
      form.store,
      (state) =>
        state.values.educationTracks[trackIndex]?.subjects[subjectIndex]
          ?.subjectDisplayName ?? ''
    )

    const isEnabled = useSelector(
      form.store,
      (state) =>
        state.values.educationTracks[trackIndex]?.subjects[subjectIndex]
          ?.active ?? false
    )

    const offeredGradeLevels = useSelector(
      form.store,
      (state) =>
        state.values.educationTracks[trackIndex]?.gradeLevels
          .filter((gl) => gl.active)
          .map((gl) => gl.gradeLevel) ?? []
    )

    const gradeLevels = useSelector(form.store, (state) =>
      (
        state.values.educationTracks[trackIndex]?.subjects[subjectIndex]
          ?.gradeLevels ?? []
      ).map((gradeLevel) => gradeLevel.gradeLevel)
    )

    return (
      <div className="space-y-4">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-medium">
            <PiCaretDown
              className={tw(isEnabled ? 'rotate-0' : '-rotate-90')}
            />{' '}
            {subjectDisplayName}
          </div>

          <form.AppField name={`${path}.active`}>
            {(field) => <field.Switch />}
          </form.AppField>
        </header>

        <div className={tw('w-full overflow-x-auto', !isEnabled && 'hidden')}>
          <table className="w-full border-collapse overflow-scroll text-sm">
            <caption className="sr-only">
              Einstellungen für {subjectDisplayName}
            </caption>
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Stufe</th>
                <th className="px-3 py-2 text-left font-medium">Scope</th>
                <th className="px-3 py-2 text-left font-medium">Berechnung</th>
                <th className="px-3 py-2 text-left font-medium">Bewertet</th>
                <th className="px-3 py-2 text-left font-medium">Bilingual</th>
                <th className="px-3 py-2 text-left font-medium">Prüfung</th>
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
                  <SubjectGradeLevelRow
                    form={form}
                    gradeLevel={gradeLevel}
                    gradeLevelIndex={index}
                    subjectIndex={subjectIndex}
                    trackIndex={trackIndex}
                  />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  },
})
