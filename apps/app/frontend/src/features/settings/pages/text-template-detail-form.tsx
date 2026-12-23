import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import type {
  TextTemplate,
  TextTemplateType,
} from '@repo/api/library/entites/text-template/text-template.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Button } from '@repo/ui/components/button.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Section } from '@repo/ui/components/section.js'
import { createNanoId } from '@repo/utils'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { PiPlus, PiTrash } from 'react-icons/pi'
import { textTemplateCollection } from '@/api/db/text-template.js'
import { useAppForm } from '@/components/forms/form.js'
import { Page } from '../components/page-components.js'
import { useSettingsHashRouter } from '../hash-router.js'

export const TextTemplateDetailPage = () => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)

  const textTemplateId = useSettingsHashRouter((s) =>
    s.getPageDetail('text-templates')
  )

  const { data: textTemplate } = useLiveQuery({
    query: (q) =>
      q
        .from({ c: textTemplateCollection })
        .where(({ c }) => eq(c.id, textTemplateId))
        .findOne(),
  })

  const form = useAppForm({
    defaultValues: {
      delimiter: textTemplate?.delimiter || ' ',
      description: textTemplate?.description || '',
      displayName: textTemplate?.displayName || '',
      gradeLevels: textTemplate?.gradeLevels || ([] as GradeLevel[]),
      multiSelect: textTemplate?.multiSelect || false,
      type: textTemplate?.type || ('student' as TextTemplateType),
      variants:
        textTemplate?.variants.map((variant) => ({
          content: variant.content,
          displayName: variant.displayName,
          id: variant.id,
        })) || [],
    },
    onSubmit: async ({ value }) => {
      if (!textTemplateId) {
        console.error('No text template id found')
        return
      }

      textTemplateCollection.update(textTemplateId, (draft) => {
        draft.displayName = value.displayName
        draft.type = value.type
        draft.gradeLevels = value.gradeLevels
        draft.description = value.description
        draft.multiSelect = value.multiSelect
        draft.variants = value.variants.map((variant) => ({
          content: variant.content,
          displayName: variant.displayName,
          id: variant.id,
        }))
      })

      form.reset()
    },
  })

  return (
    <Page.Root>
      <Page.Header
        title={`${textTemplate?.displayName}`}
        description="Kommentar-Vorlage: Detailinformationen und Bearbeitung"
      />
      <Page.Content>
        <Section.Root>
          <Section.Header title="Allgemein" />

          <Section.Body>
            <form.AppField name="displayName">
              {(field) => <field.TextInput label="Titel" placeholder="Titel" />}
            </form.AppField>
            <form.AppField name="description">
              {(field) => <field.TextArea label="Beschreibung" />}
            </form.AppField>
            <form.AppField name="gradeLevels">
              {(field) => (
                <field.MultipleGradeLevel
                  label="Geeignete Jahrgangsstufen"
                  description="Diese Vorlage wird bei der Auswahl von Jahrgangsstufen in der Schülerbeurteilung angezeigt."
                />
              )}
            </form.AppField>

            <form.AppField name="type">
              {(field) => (
                <field.Select
                  label="Typ"
                  description="Der Typ der Textvorlage bestimmt, in welchem Kontext sie verwendet werden kann."
                  placeholder="Typ auswählen"
                  options={
                    [
                      { label: 'Schülerbeurteilung', value: 'student' },
                      { label: 'Leistungsbeurteilung', value: 'performance' },
                      { label: 'Dokument', value: 'document' },
                    ] satisfies Array<{
                      value: TextTemplateType
                      label: string
                    }>
                  }
                  required
                />
              )}
            </form.AppField>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Varianten" />
          <Section.Body>
            <form.Field name="variants" mode="array">
              {(field) => {
                const hasMultipleVariants = field.state.value.length > 1
                return (
                  <>
                    {hasMultipleVariants && (
                      <>
                        <form.AppField name="multiSelect">
                          {(f) => (
                            <f.Switch
                              label="erlaube Mehrfachauswahl"
                              description="Mehrere Varianten können gleichzeitig gewählt werden"
                            />
                          )}
                        </form.AppField>
                        <form.Subscribe
                          selector={(state) => state.values.multiSelect}
                        >
                          {(multiselect) => {
                            if (!multiselect) {
                              return null
                            }
                            return (
                              <form.AppField name="delimiter">
                                {(f) => (
                                  <f.DelimiterInput
                                    label="Trennzeichen"
                                    description="Das Trennzeichen wird zwischen den ausgewählten Varianten eingefügt"
                                  />
                                )}
                              </form.AppField>
                            )
                          }}
                        </form.Subscribe>
                      </>
                    )}
                    <div className="space-y-4">
                      {field.state.value.map((_, i) => {
                        return (
                          // biome-ignore lint/suspicious/noArrayIndexKey: recommended by tanstack form for array fields
                          <div key={i}>
                            {hasMultipleVariants ? (
                              <div className="rounded-sm border border-gray-200 p-4">
                                <div className="mb-4 flex items-center justify-between gap-2">
                                  <h3 className="font-semibold">
                                    Variante {i + 1}
                                  </h3>
                                  <IconButton
                                    label="Variante löschen"
                                    onClick={() => field.removeValue(i)}
                                  >
                                    <PiTrash />
                                  </IconButton>
                                </div>
                                <div className="flex items-start gap-4">
                                  <form.AppField
                                    name={`variants[${i}].displayName`}
                                  >
                                    {(subField) => {
                                      return (
                                        <subField.TextInput
                                          label={'Titel'}
                                          placeholder={`Name der Variante ${i + 1}`}
                                          className="w-1/3"
                                        />
                                      )
                                    }}
                                  </form.AppField>
                                  <form.AppField
                                    name={`variants[${i}].content`}
                                  >
                                    {(subField) => {
                                      return (
                                        <subField.TextArea label={'Text'} />
                                      )
                                    }}
                                  </form.AppField>
                                </div>
                              </div>
                            ) : (
                              <form.AppField name={`variants[${i}].content`}>
                                {(subField) => {
                                  return <subField.TextArea label={'Text'} />
                                }}
                              </form.AppField>
                            )}
                          </div>
                        )
                      })}
                      <IconButton
                        label="Variante hinzufügen"
                        onClick={() =>
                          field.pushValue({
                            content: '' as DocumentText,
                            displayName: 'Neue Variante',
                            id: createNanoId(),
                          })
                        }
                        type="button"
                      >
                        <PiPlus />
                      </IconButton>
                    </div>
                  </>
                )
              }}
            </form.Field>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Aktionen" />
          <Section.Body>
            <Button
              variant="red"
              onClick={() => {
                showAlertDialog({
                  confirmText: 'Löschen',
                  description:
                    'Möchtest du diese Textvorlage wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.',

                  onConfirm: () => {
                    textTemplateCollection.delete(
                      textTemplateId as TextTemplate['id']
                    )
                    navigateTo({ page: 'text-templates' })
                  },
                  title: 'Textvorlage löschen',
                })
              }}
            >
              Textvorlage löschen
            </Button>
          </Section.Body>
        </Section.Root>
      </Page.Content>

      <Page.Footer form={form as any} />
    </Page.Root>
  )
}
