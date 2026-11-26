import type { Student } from '@repo/api/library/entites/student/student.js'
import type { StudentOutput } from '@repo/api/library/services/student/dto/output.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { studentCollection } from '@/api/db/student.js'
import { useAppForm } from '@/components/forms/form.js'
import { useEditStudentSheet } from '../use-edit-student-sheet.js'

export const GeneralTabContent = () => {
  const studentId = useEditStudentSheet(
    (s) => s.props?.studentId || ('' as Student['id'])
  )
  const mode = useEditStudentSheet((s) => s.props?.mode || 'update')

  const { data: student } = useLiveQuery({
    query: (q) => {
      if (!studentId || mode === 'insert') {
        return null
      }

      return q
        .from({ s: studentCollection })
        .where(({ s }) => eq(s.id, studentId))
        .findOne()
    },
  })

  const form = useAppForm({
    defaultValues: {
      active: student?.active ?? true,
      dateOfBirth: student?.dateOfBirth || null,
      firstName: student?.firstName || '',
      lastName: student?.lastName || '',
    },
    onSubmit: async ({ value }) => {
      const nextStudent: Omit<StudentOutput, 'createdAt' | 'updatedAt'> = {
        active: value.active,
        dateOfBirth: value.dateOfBirth || null,
        firstName: value.firstName,
        id: studentId,
        lastName: value.lastName,
        placeOfBirth: student?.placeOfBirth || null,
      }
      const now = new Date().toISOString()

      if (mode === 'insert') {
        await studentCollection.insert({
          ...nextStudent,
          createdAt: now,
          updatedAt: now,
        })

        useEditStudentSheet.setState({
          props: {
            mode: 'update',
          },
        })

        return
      }

      await studentCollection.update(studentId, (draft) => {
        Object.assign(draft, {
          ...nextStudent,
          createdAt: draft.createdAt,
          updatedAt: now,
        } satisfies StudentOutput)
      })
    },
  })

  return (
    <Sheet.Tab
      value="general"
      title="Allgemein"
      description="Allgemeine Informationen zum Studenten"
    >
      <Sheet.Body>
        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="vertical">
              <FieldSet.Header>
                <FieldSet.Title>Allgemeine Informationen</FieldSet.Title>
                <FieldSet.Description>
                  Persönliche Informationen des Schülers
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <div className="flex gap-4">
                  <form.AppField name="firstName">
                    {(field) => (
                      <field.TextInput label="Vorname" className="" />
                    )}
                  </form.AppField>
                  <form.AppField name="lastName">
                    {(field) => <field.TextInput label="Nachname" />}
                  </form.AppField>
                </div>

                <form.AppField name="active">
                  {(field) => (
                    <field.Switch
                      label="Aktiv?"
                      description="Ist dieser Schüler aktiv?"
                    />
                  )}
                </form.AppField>

                <form.AppField name="dateOfBirth">
                  {(field) => (
                    <field.DatePicker
                      label="Geburtsdatum"
                      description="Geburtsdatum des Schülers"
                    />
                  )}
                </form.AppField>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>
      </Sheet.Body>
      <Sheet.Footer form={form} />
    </Sheet.Tab>
  )
}
