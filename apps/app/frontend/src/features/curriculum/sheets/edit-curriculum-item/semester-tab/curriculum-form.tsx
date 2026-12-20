import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import { DecentMenu } from '@repo/ui/components/decent-menu.jsx'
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
      educationTracks.find(({ educationTrack }) => educationTrack === selectedTrack)
        ?.educationTrack ??
      first(educationTracks)?.educationTrack ??
      'PRIMARY'

    return (
      educationTracks.length === 0 ? (
        <EducationTrackForm form={form} educationTrack={activeTrack} />
      ) : (
        <DecentMenu.Root
          value={activeTrack}
          onValueChange={(value) => {
            const track = educationTracks.find(
              ({ educationTrack }) => educationTrack === value
            )
            if (track) {
              setSelectedTrack(track.educationTrack)
            }
          }}
        >
          <DecentMenu.List
            aria-label="Bildungsgang"
            className={educationTracks.length > 1 ? 'mb-10' : 'hidden'}
          >
            {educationTracks.map(({ educationTrack }) => (
              <DecentMenu.Trigger key={educationTrack} value={educationTrack}>
                {EDUCATION_TRACK_DISPLAY_NAMES[educationTrack]}
              </DecentMenu.Trigger>
            ))}
          </DecentMenu.List>
          {educationTracks.map(({ educationTrack }) => (
            <DecentMenu.Content key={educationTrack} value={educationTrack}>
              <EducationTrackForm form={form} educationTrack={educationTrack} />
            </DecentMenu.Content>
          ))}
        </DecentMenu.Root>
      )
    )
  },
})
