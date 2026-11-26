import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { useAppForm } from '@/components/forms/form.js'
import {
  type CurriculumFormValue,
  curriculumFormOpts,
  type SubjectFormValue,
} from './shared-form.js'
import { SubjectPicker } from './subject-picker.js'

export const GeneralTab = ({
  curriculumItemId,
}: {
  curriculumItemId: string
}) => {
  const { data: curriculumItem } = useLiveQuery({
    query: (q) =>
      q
        .from({ c: curriculumItemCollection })
        .where(({ c }) => eq(c.id, curriculumItemId))
        .findOne(),
  })

  const { data: subjects } = useLiveQuery({
    query: (q) =>
      q
        .from({ subject: subjectCollection })
        .where(({ subject }) => eq(subject.curriculumItemId, curriculumItemId))
        .orderBy(({ subject }) => subject.createdAt, 'asc'),
  })

  const form = useAppForm({
    ...curriculumFormOpts,
    defaultValues: {
      ...curriculumFormOpts.defaultValues,
      description: curriculumItem?.description || '',
      displayName: curriculumItem?.displayName || '',
      subjects: subjects.map(
        (subject) =>
          ({
            deletedAt: subject.deletedAt,
            displayName: subject.displayName,
            isNew: false,
            subjectId: subject.id,
          }) satisfies SubjectFormValue
      ),
    } satisfies CurriculumFormValue as CurriculumFormValue,
    onSubmit: async ({ value }) => {
      if (curriculumItemCollection.has(curriculumItemId)) {
        await curriculumItemCollection
          .update(curriculumItemId, (draft) => {
            draft.displayName = value.displayName
            draft.description = value.description
          })
          .when('settled')
      } else {
        await curriculumItemCollection
          .insert({
            description: value.description,
            displayName: value.displayName,
            id: curriculumItemId,
          })
          .when('settled')
      }

      const newSubjects = value.subjects.filter((s) => s.isNew)

      await subjectCollection.insert(
        newSubjects.map((s) => ({
          createdAt: Date.now(),
          curriculumItemId,
          deletedAt: s.deletedAt,
          displayName: s.displayName,
          id: s.subjectId,
          updatedAt: Date.now(),
        }))
      )

      const updatedSubjects = value.subjects.filter((s) => !s.isNew)

      await Promise.all(
        updatedSubjects.map(({ subjectId, deletedAt }) => {
          return subjectCollection.update(subjectId, (draft) => {
            draft.deletedAt = deletedAt
            draft.updatedAt = Date.now()
          })
        })
      )
    },
  })

  return (
    <Sheet.Tab
      value="general"
      title="Allgemein"
      description="Allgemeine Informationen zum Curriculum Item"
    >
      <Sheet.Body>
        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="vertical">
              <FieldSet.Header>
                <FieldSet.Title>Lehrplan-Eintrag</FieldSet.Title>
                <FieldSet.Description>
                  Bearbeiten Sie hier die grundlegenden Informationen zu diesem
                  Lehrplan-Eintrag.
                </FieldSet.Description>
              </FieldSet.Header>

              <FieldSet.Content>
                <form.AppField name="displayName">
                  {(field) => <field.TextInput label="Name" />}
                </form.AppField>

                <form.AppField name="description">
                  {(field) => <field.TextArea label="Beschreibung" />}
                </form.AppField>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>
        <Section.Root>
          <Section.Body>
            <SubjectPicker form={form} />
          </Section.Body>
        </Section.Root>
      </Sheet.Body>

      <Sheet.Footer form={form} />
    </Sheet.Tab>
  )
}
