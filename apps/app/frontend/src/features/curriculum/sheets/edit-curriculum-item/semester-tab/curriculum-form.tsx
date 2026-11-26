import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import { DecentMenu } from '@repo/ui/components/decent-menu.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { useSelector } from '@tanstack/react-form'
import { useState } from 'react'
import { first } from 'remeda'
import { withForm } from '../../../../../components/forms/form.jsx'
import { EducationTrackForm } from './education-track-form.jsx'
import { curriculumFormOpts } from './shared-form.jsx'

export const CurriculumItemForm = withForm({
  ...curriculumFormOpts,
  render: ({ form }) => {
    const educationTracks = useSelector(form.store, (state) =>
      state.values.educationTracks.map((track, index) => ({
        educationTrack: track.educationTrack,
        index,
      }))
    )

    const [selectedTrack, setSelectedTrack] = useState<EducationTrack | null>(
      null
    )

    const activeTrack =
      selectedTrack ?? (first(educationTracks)?.educationTrack || 'PRIMARY')

    return (
      <>
        <Render if={educationTracks.length > 1}>
          <DecentMenu
            values={educationTracks.map(
              ({ educationTrack }) =>
                ({
                  label: EDUCATION_TRACK_DISPLAY_NAMES[educationTrack],
                  value: educationTrack,
                }) as const
            )}
            value={activeTrack}
            onValueChange={(value) => setSelectedTrack(value)}
            className="mb-10"
          />
        </Render>

        <EducationTrackForm form={form} educationTrack={activeTrack} />
      </>
    )
  },
})
