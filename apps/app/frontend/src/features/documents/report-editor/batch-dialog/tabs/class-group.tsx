import {
  type ClassGroupSemesterConfig,
  DEFAULT_CLASS_GROUP_SEMESTER_CONFIG,
} from '@repo/api/library/entites/class-group/class-group-semester-config.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.jsx'
import { Section } from '@repo/ui/components/section.js'
import { getByKey, mergeDefaults } from '@repo/utils'
import { classGroupCollection } from '@/api/db/class-group.js'
import { useAppForm } from '@/components/forms/form.jsx'
import {
  useClassGroup,
  useDocumentPageParams,
  useStudents,
} from '../../hooks.js'
import { TabPage } from '../page-components.jsx'

export const ClassGroupForm = () => {
  const {
    classGroupId: classgroupId,
    semesterId,
    templateName,
  } = useDocumentPageParams()
  const { data: students = [] } = useStudents({
    classGroupId: classgroupId,
    semesterId,
  })

  const { data: classGroup } = useClassGroup()

  const semesterConfig = getByKey(classGroup?.semesterConfig || {}, semesterId)

  const form = useAppForm({
    defaultValues: {
      dateOfClassConferenceDecision:
        semesterConfig?.dateOfConferenceDecision ?? null,
      performanceComment:
        semesterConfig?.comments.performance?.additionalComment ??
        ('' as DocumentText),
      studentComment:
        semesterConfig?.comments.student?.additionalComment ??
        ('' as DocumentText),
      stylePresetId: semesterConfig?.stylePreset ?? null,
    },
    onSubmit: async ({ value }) => {
      const tx = classGroupCollection.update(classgroupId, (draft) => {
        draft.semesterConfig = {
          ...draft.semesterConfig,
          [semesterId]: mergeDefaults(
            DEFAULT_CLASS_GROUP_SEMESTER_CONFIG,
            semesterConfig,
            {
              comments: {
                performance: {
                  selectedTemplates: [],
                  ...semesterConfig?.comments.performance,
                  additionalComment: value.performanceComment,
                },
                student: {
                  selectedTemplates: [],
                  ...semesterConfig?.comments.student,
                  additionalComment: value.studentComment,
                },
              },
              dateOfConferenceDecision:
                value.dateOfClassConferenceDecision || null,
              stylePreset: value.stylePresetId || null,
            } satisfies Partial<ClassGroupSemesterConfig>
          ),
        }
      })
      await tx.when('settled')

      form.reset()
    },
  })

  return (
    <TabPage.Root>
      <TabPage.Header
        title="Klassen-Einstellungen"
        description="Gemeinsame Einstellungen für die Klasse"
      />
      <TabPage.Content>
        <Section.Root>
          <Section.Body>
            <FieldSet.Root>
              <FieldSet.Header>
                <FieldSet.Title>Abschluss</FieldSet.Title>
                <FieldSet.Description>
                  Einstellungen, die für alle Schüler der Klasse gelten.
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <form.AppField name="dateOfClassConferenceDecision">
                  {(field) => (
                    <field.DatePicker
                      label="Datum der Klassenkonferenz"
                      description="Datum, an dem die Klassenkonferenz stattgefunden hat."
                    />
                  )}
                </form.AppField>
                <form.AppField name="stylePresetId">
                  {(field) => (
                    <field.TemplateStylePresetSelect
                      label="Stilvorlage"
                      description="Die zu verwendende Stilvorlage für die Klassenberichte."
                      templateName={templateName}
                      semesterId={semesterId}
                    />
                  )}
                </form.AppField>
              </FieldSet.Content>
            </FieldSet.Root>

            <FieldSet.Root orientation="vertical">
              <FieldSet.Header>
                <FieldSet.Title>Kommentare</FieldSet.Title>
                <FieldSet.Description>
                  Gemeinsame Kommentare, die für alle Schüler der Klasse gelten.
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <form.AppField name="performanceComment">
                  {(field) => (
                    <field.DocumentComment
                      label="Leistungs-Kommentar"
                      subtitle="Leistungs-Kommentar"
                      description="Kommentar zur Leistung der gesamten Klasse."
                      placeholder="Kommentar zur Leistung der gesamten Klasse eingeben..."
                    />
                  )}
                </form.AppField>
                <form.AppField name="studentComment">
                  {(field) => (
                    <field.DocumentComment
                      label="Schüler-Kommentar"
                      subtitle="Schüler-Kommentar"
                      description="Kommentar zum Verhalten der gesamten Klasse."
                      placeholder="Kommentar zum Verhalten der gesamten Klasse eingeben..."
                    />
                  )}
                </form.AppField>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>
      </TabPage.Content>
      <TabPage.Footer form={form as any} />
    </TabPage.Root>
  )
}
