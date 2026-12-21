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
      birthCountry: student?.birthCountry ?? 'DE',
      birthDate: student?.birthDate || null,
      birthPlace: student?.birthPlace || '',
      firstName: student?.firstName || '',
      lastName: student?.lastName || '',
      nationality: student?.nationality ?? 'DE',
    },
    onSubmit: async ({ value }) => {
      const nextStudent: Omit<StudentOutput, 'createdAt' | 'updatedAt'> = {
        active: value.active,
        birthCountry: value.birthCountry,
        birthDate: value.birthDate,
        birthPlace: value.birthPlace,
        firstName: value.firstName,
        id: studentId,
        lastName: value.lastName,
        nationality: value.nationality,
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

                <form.AppField name="birthDate">
                  {(field) => (
                    <field.DatePicker
                      label="Geburtsdatum"
                      description="Geburtsdatum des Schülers"
                    />
                  )}
                </form.AppField>

                <form.AppField name="birthPlace">
                  {(field) => (
                    <field.TextInput
                      label="Geburtsort"
                      description="Geburtsort des Schülers"
                    />
                  )}
                </form.AppField>
                <div className="flex gap-4">

                  <form.AppField name="birthCountry">
                    {(field) => (
                      <field.CountrySelect
                        label="Geburtsland"
                        description="Geburtsland des Schülers"
                      />
                    )}
                  </form.AppField>

                  <form.AppField name="nationality">
                    {(field) => (
                      <field.CountrySelect
                        label="Nationalität"
                        description="Nationalität des Schülers"
                      />
                    )}
                  </form.AppField>
                </div>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>
      </Sheet.Body>
      <Sheet.Footer form={form} />
    </Sheet.Tab>
  )
}
