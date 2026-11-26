import type { UserOutput } from '@repo/api/library/services/user/outputs/user.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { CheckBoxField } from '@repo/ui/components/forms/fields/checkbox.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { createNanoId } from '@repo/utils'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { userCollection } from '@/api/db/user.js'
import { useAppForm } from '@/components/forms/form.js'
import { useEditUserSheet } from '../use-edit-user-sheet.js'

export const GeneralTabContent = () => {
  const userId = useEditUserSheet((s) => s.props?.userId || null)

  const { data: user } = useLiveQuery({ query: (q) => {
      if (!userId) {
        return null
      }

      return q
        .from({ u: userCollection })
        .where(({ u }) => eq(u.id, userId))
        .findOne()
    } })

  const form = useAppForm({
    defaultValues: {
      active: user?.active ?? true,
      isAdmin: user?.roles.includes('ADMIN') ?? false,
      isTeacher: user?.roles.includes('TEACHER') ?? false,
      name: user?.name || '',
    },
    onSubmit: async ({ value }) => {
      const roles: UserOutput['roles'] = ['USER']

      if (value.isAdmin) {
        roles.push('ADMIN')
      }
      if (value.isTeacher) {
        roles.push('TEACHER')
      }

      const next: UserOutput = {
        active: value.active,
        createdAt: user?.createdAt ?? '',
        id: userId || createNanoId<UserOutput['id']>(),
        lastLoginAt: user?.lastLoginAt ?? null,
        name: value.name,
        roles,
        updatedAt: user?.updatedAt ?? '',
      }

      if (!userId) {
        await userCollection.insert(next)
      } else {
        await userCollection.update(userId, (draft) => {
          Object.assign(draft, next satisfies UserOutput)
        })
      }
    },
  })

  return (
    <Sheet.Tab
      value="general"
      title="Allgemein"
      description="Allgemeine Informationen zum Benutzer"
    >
      <Sheet.Body>
        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="vertical">
              <FieldSet.Header>
                <FieldSet.Title>Benutzerdaten</FieldSet.Title>
                <FieldSet.Description>
                  Grundlegende Informationen zum Benutzeraccount.
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <FieldSet.Group>
                  <form.AppField name="name">
                    {(field) => <field.TextInput label="Name" />}
                  </form.AppField>
                </FieldSet.Group>

                <form.AppField name="active">
                  {(field) => (
                    <field.Switch
                      label="Aktiv"
                      description="Benutzer ist aktiv und kann sich einloggen"
                    />
                  )}
                </form.AppField>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="vertical">
              <FieldSet.Header>
                <FieldSet.Title>Rollen</FieldSet.Title>
                <FieldSet.Description>
                  Berechtigungen des Benutzers.
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <form.Field name="isAdmin">
                  {(field) => (
                    <CheckBoxField
                      id={field.name}
                      label="Admin"
                      isChecked={field.state.value}
                      onChange={field.setValue}
                      orientation="horizontal"
                    />
                  )}
                </form.Field>

                <form.Field name="isTeacher">
                  {(field) => (
                    <CheckBoxField
                      id={field.name}
                      label="Lehrkraft"
                      isChecked={field.state.value}
                      onChange={field.setValue}
                      orientation="horizontal"
                    />
                  )}
                </form.Field>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>
      </Sheet.Body>
      <Sheet.Footer form={form} />
    </Sheet.Tab>
  )
}
