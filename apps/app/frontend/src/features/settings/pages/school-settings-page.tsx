import { createGradeLevelRange } from '@repo/api/library/entites/gradelevel/create-gradelevel-range.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SemesterSettings } from '@repo/api/library/entites/semester/semester-settings.js'
import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import type { GermanState } from '@repo/api/library/entites/settings/german-states.js'
import { SelectField } from '@repo/ui/components/forms/fields/select.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { Section } from '@repo/ui/components/section.js'
import { useSelector } from '@tanstack/react-store'
import { useCallback } from 'react'
import {
  createSemesterTransaction,
  semesterCollection,
} from '@/api/db/semester.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import { useAppForm } from '@/components/forms/form.js'
import { salutationOptions } from '@/features/teachers/sheets/edit-teacher-sheet/index.jsx'
import { Line, Page } from '../components/page-components.jsx'
import { useGermanStateOptions } from '../hooks/use-german-states.js'

export const EDUCATION_TRACK_OPTIONS = Object.entries(
  EDUCATION_TRACK_DISPLAY_NAMES
)
  .map(([educationTrack, label]) => ({
    label,
    value: educationTrack as EducationTrack,
  }))
  .sort((a, b) => a.label.localeCompare(b.label))

const MAX_GRADELEVELS = createGradeLevelRange(1 as GradeLevel, 13 as GradeLevel)

export const SchoolSettingsPage = () => {
  const activeSchoolYear = useActiveSchoolYear()
  const semester = activeSchoolYear.semester
  const settings = semester?.settings

  const get = useCallback(
    <K extends keyof SemesterSettings>(key: K): SemesterSettings[K] => {
      return settings?.[key] as SemesterSettings[K]
    },
    [settings]
  )

  const form = useAppForm({
    defaultValues: {
      abitur_examCommitteeChair: get('abitur_examCommitteeChair') || '',
      city: get('school_address_city') || '',
      displayName: get('school_displayName') || '',

      educationTracks: get('educationTracks') || [],
      email: get('school_contact_email') || '',
      gradeLevels: get('gradeLevels') || [],

      phone: get('school_contact_phone') || '',
      postalCode: get('school_address_postalCode') || '',

      principal_displayName: get('school_principal_displayName') || '',
      principal_salutation: get('school_principal_salutation') ?? 'ms',

      sec2Coordinator_displayName:
        get('school_sec2Coordinator_displayName') || '',
      sec2Coordinator_salutation:
        get('school_sec2Coordinator_salutation') ?? 'ms',

      state: get('school_address_state') || 'MV',

      street: get('school_address_street') || '',
      web: get('school_contact_website') || '',
    },
    onSubmit: async ({ value }) => {
      const nextSettings: Partial<SemesterSettings> = {
        abitur_examCommitteeChair: value.abitur_examCommitteeChair,
        educationTracks: value.educationTracks,
        gradeLevels: value.gradeLevels,
        school_address_city: value.city,
        school_address_postalCode: value.postalCode,
        school_address_state: value.state,
        school_address_street: value.street,
        school_contact_email: value.email,
        school_contact_phone: value.phone,
        school_contact_website: value.web,
        school_displayName: value.displayName,
        school_principal_displayName: value.principal_displayName,
        school_principal_salutation: value.principal_salutation,
        school_sec2Coordinator_displayName: value.sec2Coordinator_displayName,
        school_sec2Coordinator_salutation: value.sec2Coordinator_salutation,
      }

      const upsertSemesterTx = createSemesterTransaction()

      upsertSemesterTx.mutate(() => {
        activeSchoolYear.semesters.forEach((item) => {
          semesterCollection.update(item.id, (draft) => {
            draft.settings = Object.assign({}, draft.settings, nextSettings)
          })
        })
      })

      await (await upsertSemesterTx.commit()).when('settled')

      form.reset(value)
    },
  })

  const germanStateOptions = useGermanStateOptions()

  const maxGradeLevel = useSelector(form.store, (state) => {
    return Math.max(...(state.values.gradeLevels || [0])) as GradeLevel
  })

  const isGymnasial = useSelector(form.store, (state) => {
    return state.values.educationTracks?.includes('GYMNASIAL') ?? false
  })

  return (
    <Page.Root>
      <Page.Header
        title="Grunddaten"
        description={`Kontakt- und Adressdaten der Schule für ${activeSchoolYear.schoolYearDisplayName}`}
      />
      <Page.Content>
        <Section.Root>
          <Section.Header title="Adresse" />

          <Section.Body>
            <form.AppField name="displayName">
              {(field) => (
                <field.TextInput
                  label="Name der Schule"
                  placeholder="Name der Schule"
                />
              )}
            </form.AppField>

            <form.AppField name="street">
              {(field) => (
                <field.TextInput label="Straße" placeholder="Straße" />
              )}
            </form.AppField>

            <Line>
              <form.AppField name="postalCode">
                {(field) => (
                  <field.TextInput
                    label="Postleitzahl"
                    placeholder="Postleitzahl"
                    className="w-1/3"
                  />
                )}
              </form.AppField>

              <form.AppField name="city">
                {(field) => (
                  <field.TextInput label="Stadt" placeholder="Stadt" />
                )}
              </form.AppField>

              <form.AppField name="state">
                {(field) => (
                  <SelectField
                    label="Bundesland"
                    placeholder="Bundesland auswählen"
                    options={germanStateOptions}
                    orientation="vertical"
                    id="german-state-select"
                    value={field.state.value}
                    onChange={([next]) => {
                      field.setValue(next as GermanState)

                      const selectedEducationTracks =
                        form.getFieldValue('educationTracks')

                      const filteredEducationTracks =
                        selectedEducationTracks.filter((educationTrack) =>
                          EDUCATION_TRACK_OPTIONS.some(
                            (option) => option.value === educationTrack
                          )
                        )

                      form.setFieldValue(
                        'educationTracks',
                        filteredEducationTracks
                      )
                    }}
                    required
                  />
                )}
              </form.AppField>
            </Line>

            <Line>
              <form.AppField name="educationTracks">
                {(field) => (
                  <field.ToggleGroup
                    label="Schultypen"
                    options={EDUCATION_TRACK_OPTIONS}
                    placeholder="Schultypen"
                    className="w-full"
                    multiple
                    required
                  />
                )}
              </form.AppField>
            </Line>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Kontakt-Daten" />
          <Section.Body>
            <Line>
              <form.AppField name="phone">
                {(field) => (
                  <field.TextInput
                    label="Telefonnummer"
                    placeholder="Telefonnummer"
                  />
                )}
              </form.AppField>

              <form.AppField name="email">
                {(field) => (
                  <field.TextInput label="E-Mail" placeholder="E-Mail" />
                )}
              </form.AppField>
            </Line>

            <form.AppField name="web">
              {(field) => (
                <field.TextInput label="Webseite" placeholder="Webseite" />
              )}
            </form.AppField>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Verantwortliche" />
          <Section.Body>
            <Line>
              <form.AppField name="principal_salutation">
                {(field) => (
                  <field.Select
                    label="Anrede"
                    options={salutationOptions}
                    orientation="vertical"
                    placeholder="Anrede"
                    required
                    className="w-30"
                  />
                )}
              </form.AppField>
              <form.AppField name="principal_displayName">
                {(field) => (
                  <field.TextInput
                    label="Name der Schulleitung"
                    placeholder="Name"
                    className="w-full"
                  />
                )}
              </form.AppField>
            </Line>

            <Render if={isGymnasial}>
              <Line>
                <form.AppField name="sec2Coordinator_salutation">
                  {(field) => (
                    <field.Select
                      label="Anrede"
                      options={salutationOptions}
                      orientation="vertical"
                      placeholder="Anrede"
                      required
                      className="w-30"
                    />
                  )}
                </form.AppField>
                <form.AppField name="sec2Coordinator_displayName">
                  {(field) => (
                    <field.TextInput
                      label="Name der Sekundarstufe 2 Koordination"
                      placeholder="Name"
                      className="w-full"
                    />
                  )}
                </form.AppField>
              </Line>
            </Render>

            <Render if={maxGradeLevel >= 12}>
              <form.AppField name="abitur_examCommitteeChair">
                {(field) => (
                  <field.TextInput
                    label="Name der Abitur-Prüfungskommission"
                    placeholder="Name"
                    className="w-full"
                  />
                )}
              </form.AppField>
            </Render>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Einstellungen" />
          <Section.Body>
            <form.AppField name="gradeLevels">
              {(field) => (
                <field.MultipleGradeLevel
                  label="Klassenstufe"
                  description="Klassenstufen, die in diesem Schuljahr unterrichtet werden"
                  required
                  gradeLevels={MAX_GRADELEVELS}
                />
              )}
            </form.AppField>
          </Section.Body>
        </Section.Root>
      </Page.Content>
      <Page.Footer form={form as any} />
    </Page.Root>
  )
}
