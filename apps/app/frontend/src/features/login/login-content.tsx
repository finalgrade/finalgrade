import { Button } from '@repo/ui/components/button.js'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { usePublicSettings } from '@/api/public-settings.js'
import { auth } from '@/api/session.js'
import { useAppForm } from '@/components/forms/form.js'
import { Page } from '@/components/page.js'
import { SplitPage } from '@/components/split-page.js'
import { IS_DEV } from '@/constants/is-dev.js'

export const LoginContent = () => {
  const { redirect } = useSearch({
    from: '/login',
  })

  const navigate = useNavigate({
    from: '/login',
  })

  const form = useAppForm({
    defaultValues: {
      password: '',
      username: '',
    },
    onSubmit: async ({ value }) => {
      await auth.signIn(value.username, value.password)
      // Navigate to the redirect URL using router navigation
      // @ts-expect-error - TypeScript doesn't know about the custom 'redirect' property in search
      navigate({ to: redirect })
    },
  })

  const { data: publicSettings } = usePublicSettings()

  return (
    <Page.Root scrollable>
      <SplitPage.Root>
        <SplitPage.Content className="">
          <div className="mx-auto w-full max-w-96 space-y-6 pt-10 md:pt-30">
            <header className="text-center">
              <p className="text-gray-500">{publicSettings?.schoolName}</p>
              <h1 className="mt-2 mb-6 text-2xl font-bold">
                Willkommen zurück
              </h1>

              <p className="text-gray-500">
                Bitte melden Sie sich mit Ihren Zugangsdaten an.
              </p>
            </header>

            <form.AppForm>
              <form.AppField name="username">
                {(field) => (
                  <field.TextInput label="Benutzername" placeholder="" />
                )}
              </form.AppField>

              <form.AppField name="password">
                {(field) => (
                  <field.TextInput
                    label="Password"
                    placeholder=""
                    type="password"
                  />
                )}
              </form.AppField>

              {IS_DEV && (
                <p className="text-gray-500">
                  admin / admin <br /> müller / 123456
                </p>
              )}

              <Button
                disabled={form.state.isSubmitting}
                variant="primary"
                type="submit"
                onClick={async () => {
                  await form.handleSubmit()
                }}
                className="w-full"
              >
                {form.state.isSubmitting ? 'Anmelden...' : 'Anmelden'}
              </Button>
            </form.AppForm>
          </div>
        </SplitPage.Content>
        <SplitPage.Image src="/init-school.png" alt="Welcome" />
      </SplitPage.Root>
    </Page.Root>
  )
}
