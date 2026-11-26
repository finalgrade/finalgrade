import { passwordValidator } from '@repo/api/library/services/user/password-validator.js'
import { Button } from '@repo/ui/components/button.js'
import { DefinitionList } from '@repo/ui/components/definition-list.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { TextField } from '@repo/ui/components/forms/fields/text.js'
import { Section } from '@repo/ui/components/section.js'
import { showToast } from '@repo/ui/components/toaster.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { useSelector } from '@tanstack/react-form'
import { trpc } from '@/api/adapters/trpc.js'
import { teacherCollection } from '@/api/db/teacher.js'
import { useSession } from '@/api/session.js'
import { useAppForm } from '@/components/forms/form.js'
import { UserRoleBadge } from '@/components/role-badge.jsx'
import { Page } from '../components/page-components.js'

export const ProfileSettingsPage = () => {
  const { data: session } = useSession()
  const userId = session?.user.id ?? null
  const teacherId = session?.user.teacherId ?? null

  const { data: teacher } = useLiveQuery({ query: (q) => {
      if (!teacherId) {
        return undefined
      }

      return q
        .from({ t: teacherCollection })
        .where(({ t }) => eq(t.id, teacherId))
        .findOne()
    } })

  const form = useAppForm({
    defaultValues: {
      confirmPassword: '',
      newPassword: '',
      oldPassword: '',
    },
    onSubmit: async ({ value }) => {
      if (!userId) {
        return
      }
      try {
        const success = await trpc.users.updatePassword.mutate({
          newPassword: value.newPassword,
          oldPassword: value.oldPassword,
          userId,
        })

        if (success === false) {
          throw new Error('Password update failed')
          return
        }

        showToast({
          description: 'Dein Passwort wurde erfolgreich geändert.',
          title: 'Passwort geändert',
          type: 'success',
        })
        form.reset()
      } catch {
        showToast({
          description:
            'Das Passwort konnte nicht geändert werden. Überprüfe dein aktuelles Passwort.',
          title: 'Fehler beim Ändern des Passworts',
          type: 'error',
        })
      }
    },
  })

  const values = useSelector(form.store, (s) => s.values)
  const passwordsMatch =
    values.newPassword === values.confirmPassword &&
    values.newPassword.length > 0
  const isValid =
    values.oldPassword.length > 0 &&
    passwordsMatch &&
    passwordValidator.isValid(values.newPassword)

  return (
    <Page.Root>
      <Page.Header
        title="Profil"
        description="Deine persönlichen Informationen und Sicherheitseinstellungen"
      />
      <Page.Content>
        <Section.Root>
          <Section.Body>
            <DefinitionList.Root>
              <DefinitionList.Item
                term="Benutzername"
                description={session?.user.name}
              />
              {teacher && (
                <DefinitionList.Item
                  term="Lehrkraft"
                  description={`${teacher.firstName} ${teacher.lastName}`}
                />
              )}
              <DefinitionList.Item
                term="Rollen"
                description={
                  <ul className="flex items-center gap-1">
                    {session?.user.roles.map((role) => (
                      <UserRoleBadge key={role} role={role} />
                    ))}
                  </ul>
                }
              />
            </DefinitionList.Root>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="horizontal">
              <FieldSet.Title>Passwort ändern</FieldSet.Title>
              <FieldSet.Content>
                <form.Field name="oldPassword">
                  {(field) => (
                    <TextField
                      id={field.name}
                      type="password"
                      label="Aktuelles Passwort"
                      placeholder="Aktuelles Passwort"
                      value={field.state.value}
                      onChange={field.handleChange}
                    />
                  )}
                </form.Field>

                <form.AppField name="newPassword">
                  {(field) => (
                    <div className="flex flex-col gap-2">
                      <field.PasswordInput label="Neues Passwort" />
                    </div>
                  )}
                </form.AppField>

                <form.AppField name="confirmPassword">
                  {(field) => (
                    <field.PasswordInput
                      label="Neues Passwort"
                      checkStrength={false}
                    />
                  )}
                </form.AppField>
              </FieldSet.Content>
            </FieldSet.Root>

            <Button
              variant="primary"
              onClick={() => form.handleSubmit()}
              disabled={!isValid}
            >
              Passwort ändern
            </Button>
          </Section.Body>
        </Section.Root>
      </Page.Content>
    </Page.Root>
  )
}
