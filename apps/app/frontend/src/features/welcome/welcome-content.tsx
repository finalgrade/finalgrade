import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { GermanState } from '@repo/api/library/entites/settings/german-states.js'
import { passwordValidator } from '@repo/api/library/services/user/password-validator.js'
import { Button } from '@repo/ui/components/button.js'
import { Field } from '@repo/ui/components/forms/field/index.jsx'
import { CheckBoxField } from '@repo/ui/components/forms/fields/checkbox.jsx'
import { useNavigate } from '@tanstack/react-router'
import { trpc } from '@/api/adapters/trpc.js'
import {
  refetchPublicSettings,
  usePublicSettings,
} from '@/api/public-settings.js'
import { auth } from '@/api/session.js'
import { useAppForm } from '@/components/forms/form.js'
import { Page } from '@/components/page.js'
import { SplitPage } from '@/components/split-page.js'
import { IS_DEV } from '@/constants/is-dev.js'
import { useGermanStateOptions } from '../settings/hooks/use-german-states.js'
import { EDUCATION_TRACK_OPTIONS } from '../settings/pages/school-settings-page.jsx'

export const WelcomeContent = () => {
  const navigate = useNavigate({
    from: '/welcome',
  })

  const form = useAppForm({
    defaultValues: {
      adminUserDisplayName: 'admin',
      adminUserPassword: '',
      educationTracks: ['INTERMEDIATE_SECONDARY'] as EducationTrack[],
      germanState: 'MV' as GermanState,
      initCommonData: true,
      schoolName: '',
    },
    onSubmit: async ({ value }) => {
      await trpc.system.init.mutate({
        adminUserDisplayName: value.adminUserDisplayName,
        adminUserPassword: value.adminUserPassword,
        educationTracks: value.educationTracks,
        germanState: value.germanState,
        initCommonData: value.initCommonData,
        schoolName: value.schoolName,
      })
      await auth.signIn(value.adminUserDisplayName, value.adminUserPassword)
      navigate({
        search: {
          searchTerm: '',
        },
        to: '/curriculum',
      })
      refetchPublicSettings()
    },
  })

  const germanStateOptions = useGermanStateOptions()

  const { data: publicSettings } = usePublicSettings()
  if (publicSettings?.isInitialSetupCompleted && !IS_DEV) {
    return navigate({ to: '/' })
  }

  return (
    <Page.Root scrollable>
      <SplitPage.Root>
        <SplitPage.Content className="">
          <div className="mx-auto w-full max-w-lg space-y-8 px-4">
            <header>
              <h1 className="text-2xl font-bold">Willkommen!</h1>
              <p className="mt-2 text-gray-500">
                Schön, dass Sie dabei sind. Richten Sie Ihre Schule in wenigen
                Schritten ein — das dauert nur eine Minute.
              </p>
            </header>

            <div className="space-y-10">
              <div className="space-y-8">
                <h2 className="mb-3 text-sm font-semibold tracking-wide text-gray-700 uppercase">
                  Ihre Schule
                </h2>
                <form.AppField
                  name="schoolName"
                  validators={{
                    onBlur: ({ value }) => {
                      return !value
                        ? 'Bitte geben Sie den Schulnamen ein.'
                        : undefined
                    },
                    onChange: ({ fieldApi }) => {
                      fieldApi.validate('blur')
                    },
                  }}
                >
                  {(field) => {
                    return (
                      <field.TextInput
                        label="Schulname"
                        placeholder="z.B. Gymnasium am Stadtpark"
                      />
                    )
                  }}
                </form.AppField>

                <form.AppField name="germanState">
                  {(field) => {
                    return (
                      <field.Select
                        label="Bundesland"
                        description="Bundesland, das der Schule angehört"
                        options={germanStateOptions}
                        placeholder="Bundesland"
                        required
                      />
                    )
                  }}
                </form.AppField>

                <form.AppField name="educationTracks">
                  {(field) => {
                    return (
                      <Field.Root
                        orientation="horizontal"
                        className="items-start"
                      >
                        <Field.Content>
                          <Field.Label>Bildungsgänge</Field.Label>
                          <Field.Description>
                            Bildungsgänge, die an der Schule angeboten werden
                          </Field.Description>
                        </Field.Content>
                        <Field.Input className="flex w-40 flex-col gap-2">
                          {EDUCATION_TRACK_OPTIONS.map((option) => (
                            <CheckBoxField
                              id={`education-track-${option.value}`}
                              label={option.label}
                              key={option.value}
                              className="flex justify-between gap-2"
                              orientation="horizontal"
                              isChecked={field.state.value.includes(
                                option.value
                              )}
                              onChange={(checked) => {
                                const next = new Set(field.state.value)
                                if (checked) {
                                  next.add(option.value)
                                } else {
                                  next.delete(option.value)
                                }

                                field.setValue(Array.from(next))
                              }}
                            />
                          ))}
                        </Field.Input>
                      </Field.Root>
                    )
                  }}
                </form.AppField>
              </div>

              <div>
                <h2 className="mb-3 text-sm font-semibold tracking-wide text-gray-700 uppercase">
                  Administrator-Konto
                </h2>
                <div className="space-y-4">
                  <form.AppField
                    name="adminUserDisplayName"
                    validators={{
                      onBlur: ({ value }) => {
                        return !value
                          ? 'Bitte geben Sie einen Benutzernamen ein.'
                          : undefined
                      },
                      onChange: ({ fieldApi }) => {
                        fieldApi.validate('blur')
                      },
                    }}
                  >
                    {(field) => (
                      <field.TextInput
                        label="Benutzername"
                        placeholder="admin"
                      />
                    )}
                  </form.AppField>

                  <form.AppField
                    name="adminUserPassword"
                    validators={{
                      onBlur: ({ value }) => {
                        const result = passwordValidator.validate(value)
                        return result.some((r) => !r.isValid)
                          ? 'Das Passwort erfüllt nicht alle Anforderungen.'
                          : undefined
                      },
                      onChange: ({ fieldApi }) => {
                        fieldApi.validate('blur')
                      },
                    }}
                  >
                    {(field) => (
                      <div className="space-y-3">
                        <field.PasswordInput label="Passwort" />
                      </div>
                    )}
                  </form.AppField>
                </div>
              </div>

              <div>
                <h2 className="mb-3 text-sm font-semibold tracking-wide text-gray-700 uppercase">
                  Einstellungen
                </h2>
                <form.AppField name="initCommonData">
                  {(field) => (
                    <field.Switch
                      label="Beispieldaten installieren"
                      description="Es werden Klassen, Kurse und Benutzer angelegt, damit Sie die Funktionen der Software direkt ausprobieren können. Sie können diese Daten später jederzeit löschen."
                    />
                  )}
                </form.AppField>
              </div>

              <Button
                disabled={form.state.isSubmitting}
                variant="primary"
                onClick={async () => {
                  await form.validateAllFields('blur')
                  await form.handleSubmit()
                }}
                className="w-full"
              >
                {form.state.isSubmitting
                  ? 'Wird eingerichtet…'
                  : 'Einrichtung abschließen'}
              </Button>
            </div>
          </div>
        </SplitPage.Content>

        <SplitPage.Image src="/init-school.png" alt="Schule" />
      </SplitPage.Root>
    </Page.Root>
  )
}
