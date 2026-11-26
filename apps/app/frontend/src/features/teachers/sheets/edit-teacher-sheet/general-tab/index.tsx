import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeacherOutput } from '@repo/api/library/services/teacher/outputs/teacher.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { TagSelectorField } from '@repo/ui/components/forms/fields/tag-selector.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { createNanoId, SalutationSchema } from '@repo/utils'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { teacherCollection } from '@/api/db/teacher.js'
import { useSubjects } from '@/api/queries.js'
import { useAppForm } from '@/components/forms/form.js'
import { salutationOptions } from '../index.js'
import { useEditTeacherSheet } from '../use-edit-teacher-sheet.js'

export const GeneralTabContent = () => {
  const teacherId = useEditTeacherSheet((s) => s.props?.teacherId || null)

  const { data: teacher } = useLiveQuery({
    query: (q) => {
      if (!teacherId) {
        return null
      }

      return q
        .from({ t: teacherCollection })
        .where(({ t }) => eq(t.id, teacherId))
        .findOne()
    },
  })

  const form = useAppForm({
    defaultValues: {
      academicTitle: teacher?.academicTitle || '',
      alias: teacher?.alias.join(', ') || '',
      firstName: teacher?.firstName || '',
      lastName: teacher?.lastName || '',
      salutation: teacher?.salutation || SalutationSchema.options[0],
      subjectIds: teacher?.subjectIds || [],
      userId: teacher?.userId || null,
    },
    onSubmit: async ({ value }) => {
      const next: Omit<TeacherOutput, 'createdAt' | 'updatedAt'> = {
        academicTitle: value.academicTitle,
        alias: value.alias
          .split(',')
          .map((a) => a.trim())
          .filter((a) => a),
        firstName: value.firstName,
        id: teacherId || createNanoId<TeacherOutput['id']>(),
        lastName: value.lastName,
        salutation: value.salutation,
        subjectIds: value.subjectIds,
        userId: value.userId,
      }
      const now = new Date().toISOString()

      if (!teacherId) {
        await teacherCollection.insert({
          ...next,
          createdAt: now,
          updatedAt: now,
        })
      } else {
        await teacherCollection.update(teacherId, (draft) => {
          Object.assign(draft, {
            ...next,
            createdAt: draft.createdAt,
            updatedAt: now,
          } satisfies TeacherOutput)
        })
      }
    },
  })

  const { data: subjects = [] } = useSubjects()

  return (
    <Sheet.Tab
      value="general"
      title="Allgemein"
      description="Allgemeine Informationen zum Lehrer"
    >
      <Sheet.Body>
        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="vertical">
              <FieldSet.Header>
                <FieldSet.Title>Persönliche Informationen</FieldSet.Title>
                <FieldSet.Description>
                  Geben Sie die persönlichen Daten des Lehrers ein.
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <FieldSet.Group>
                  <form.AppField name="firstName">
                    {(field) => <field.TextInput label="Vorname" />}
                  </form.AppField>

                  <form.AppField name="lastName">
                    {(field) => <field.TextInput label="Nachname" />}
                  </form.AppField>

                  <form.AppField name="alias">
                    {(field) => <field.TextInput label="Alias" />}
                  </form.AppField>
                </FieldSet.Group>

                <form.AppField name="salutation">
                  {(field) => (
                    <field.Select
                      label="Anrede"
                      options={salutationOptions}
                      placeholder="Anrede wählen"
                    />
                  )}
                </form.AppField>
                <form.AppField name="academicTitle">
                  {(field) => (
                    <field.Select
                      label="Titel"
                      options={[
                        { label: 'Dr.', value: 'Dr.' },
                        { label: 'Prof.', value: 'Prof.' },
                      ]}
                      placeholder="Titel wählen"
                      required={false}
                    />
                  )}
                </form.AppField>
                <form.AppField name="userId">
                  {(field) => (
                    <field.UserSelect
                      label="Verknüpfter Benutzer"
                      description="Lehrer zugeordneter Benutzeraccount"
                      orientation="horizontal"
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
                <FieldSet.Title>Fächer & Aktivität</FieldSet.Title>
                <FieldSet.Description>
                  Geben Sie die Fächer an, die dieser Lehrer unterrichten kann,
                  und ob er aktiv ist.
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <form.Field name="subjectIds">
                  {(field) => (
                    <TagSelectorField
                      id={field.name}
                      label="Fächer"
                      description="Die Fächer, die dieser Lehrer unterrichten kann. Zuordnung hilfe beim Import aus anderen Quellen"
                      options={subjects.map((s) => ({
                        description: s.curriculumItem.displayName,
                        label: s.subject.displayName,
                        value: s.subject.id,
                      }))}
                      value={field.state.value}
                      onChange={(val) => field.setValue(val as Subject['id'][])}
                      placeholder="Fächer auswählen..."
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
