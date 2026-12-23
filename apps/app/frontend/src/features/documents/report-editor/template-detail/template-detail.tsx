import { DEFAULT_TEMPLATE_SEMESTER_CONFIG } from '@repo/api/library/entites/template-semester/template-semester-config.js'
import { createTemplateSemesterId } from '@repo/api/library/entites/template-semester/template-semester-id.js'
import type {
  CustomTemplateStylePreset,
  CustomTemplateStylePresetId,
} from '@repo/api/library/entites/templates/style-presets/custom-style-preset.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.jsx'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { CollapsableField } from '@repo/ui/components/forms/field/collapsable-field.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Section } from '@repo/ui/components/section.js'
import { createNanoId } from '@repo/utils'
import { useSelector } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { produce } from 'immer'
import { useEffect } from 'react'
import { PiCaretLeftBold, PiTrash } from 'react-icons/pi'
import {
  createTemplateSemesterTransaction,
  templateSemesterCollection,
} from '@/api/db/template-semester.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import {
  useSemesterOptionsResolver,
  useStyleOptionsResolver,
  useTemplateByName,
  useTemplateSemester,
} from '@/api/template-hooks.js'
import { useAppForm } from '@/components/forms/form.js'
import { TemplateOptionMapField } from '@/components/forms/template-options/template-option-field.jsx'
import { useUnsavedChangesGuard } from '@/hooks/use-unsafed-changes-guard.js'
import { useDocumentPageParams } from '../hooks.js'
import { useTemplateLiveFormStore } from '../live-form-store/template.js'
import { CustomTemplateStylePresetForm } from './custom-template-preset-form.jsx'
import type { TemplateReportFormFields } from './form.js'
import { GradeLevelStylePresetSelectorField } from './gradelevel-style-preset-select-field.jsx'
import { TemplateOptionConfigField } from './template-option-config-field.jsx'

export const TemplateDetail = () => {
  const { templateName, semesterId } = useDocumentPageParams()

  const activeSchoolYear = useActiveSchoolYear()

  const navigate = useNavigate({
    from: '/documents',
  })

  const { data: template } = useTemplateByName({
    semesterId,
    templateName,
  })

  const { data: templateSemester } = useTemplateSemester({
    templateName,
  })

  const { resolvedStyleOptions } = useStyleOptionsResolver(templateName)
  const { resolvedSemesterOptions } = useSemesterOptionsResolver({
    semesterId: null,
    studentId: null,
    templateName,
  })

  const form = useAppForm({
    defaultValues: {
      customPresets: templateSemester?.config.customPresets ?? [],
      defaultBaseSettingsPresetsByGradeLevel:
        templateSemester?.config.defaultPresetsByGradeLevel ?? {},
      semesterOptionsConfigs:
        templateSemester?.config.semesterOptionConfigs || [],
      styleOptionConfig: templateSemester?.config.styleOptionConfigs || {},
    } satisfies TemplateReportFormFields,
    onSubmit: async ({ value }) => {
      const templateSemesterTx = createTemplateSemesterTransaction()

      const upsertTemplateSemesterTx = templateSemesterTx.mutate(async () => {
        await Promise.all(
          activeSchoolYear.semesters.map(async (semester) => {
            const templateSemesterId = createTemplateSemesterId({
              semesterId: semester.id,
              templateName,
            })

            const nextConfig = produce(
              DEFAULT_TEMPLATE_SEMESTER_CONFIG,
              (draft) => {
                draft.semesterOptionConfigs = value.semesterOptionsConfigs
                draft.styleOptionConfigs = value.styleOptionConfig
                draft.customPresets = value.customPresets
                draft.defaultPresetsByGradeLevel =
                  value.defaultBaseSettingsPresetsByGradeLevel
              }
            )

            if (!templateSemesterCollection.has(templateSemesterId)) {
              await templateSemesterCollection.insert({
                config: nextConfig,
                id: templateSemesterId,
                schoolYearId: activeSchoolYear.schoolYearId,
                semesterId: semester.id,
                templateName,
              })
            } else {
              await templateSemesterCollection.update(
                templateSemesterId,
                (draft) => {
                  draft.config = nextConfig
                }
              )
            }
          })
        )
      })

      const upsertTemplateSemesterTxResult =
        await upsertTemplateSemesterTx.commit()

      await upsertTemplateSemesterTxResult.when('settled')

      form.reset()
    },
  })

  const setLiveValues = useTemplateLiveFormStore((s) => s.setLiveValues)
  const clearLiveValues = useTemplateLiveFormStore((s) => s.clearLiveValues)

  useEffect(() => {
    const sub = form.store.subscribe(({ values }) => {
      if (values) {
        setLiveValues({ templateName, values })
      }
    })

    return () => {
      sub.unsubscribe()
      clearLiveValues()
    }
  }, [templateName, setLiveValues, clearLiveValues, form.store])

  useUnsavedChangesGuard({
    disabled: form.store.state.isDefaultValue,
    onDiscard: () => {
      form.reset()
    },
    onSave: () => {
      form.handleSubmit()
    },
    shouldBlockFn: () => !form.state.isDefaultValue,
  })

  const createPreset = () => {
    const newPreset: CustomTemplateStylePreset = {
      displayName: 'Neues Preset',
      id: createNanoId<CustomTemplateStylePresetId>(),
      styleOptionValueMap: {},
    }

    form.setFieldValue('customPresets', [
      ...form.getFieldValue('customPresets'),
      newPreset,
    ])
  }

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)

  const closeDetail = () => {
    navigate({
      search: (prev) => ({
        ...prev,
        templateDetailsIsOpen: false,
      }),
    })
  }

  return (
    <FormWrapper.Root className="h-full w-120 pt-4">
      <FormWrapper.Header className="flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <IconButton label="Template Detail schließen" onClick={closeDetail}>
            <PiCaretLeftBold />
          </IconButton>
          <div>
            <h2 className="text-lg font-medium">{template?.displayName}</h2>
          </div>
        </div>
      </FormWrapper.Header>

      <FormWrapper.Content>
        <Section.Root>
          <Section.Body>
            <p className="text-gray-500">{template?.description}</p>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Stil Grundeinstellungen" />
          <Section.Body>
            <form.Field name="styleOptionConfig">
              {(field) => (
                <TemplateOptionMapField
                  value={field.state.value}
                  defaultValueMap={
                    resolvedStyleOptions.layers.definition.effectiveMap
                  }
                  optionDefinitions={template?.styleOptionDefinitions || []}
                  onChange={(next) => {
                    field.setValue(next)
                  }}
                  canReset
                />
              )}
            </form.Field>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Presets">
            <IconButton
              label="Neues Preset"
              onClick={() => {
                createPreset()
              }}
            >
              +
            </IconButton>
          </Section.Header>
          <Section.Body>
            <form.Field name="customPresets" mode="array">
              {(field) => {
                return field.state.value.map((preset, index) => {
                  return (
                    <CollapsableField.Root key={preset.id}>
                      <CollapsableField.Trigger>
                        <div className="flex w-full items-center justify-between">
                          <div>{preset.displayName}</div>

                          <IconButton
                            label="Preset löschen"
                            colorMode="red"
                            variant="decent"
                            onClick={async (e) => {
                              e.stopPropagation()

                              await showAlertDialog({
                                confirmText: 'Löschen',
                                description: `Preset "${preset.displayName}" löschen?`,
                                onConfirm: () => {
                                  const nextPresets = [...field.state.value]
                                  nextPresets.splice(index, 1)
                                  field.setValue(nextPresets)
                                },
                                title: 'Preset löschen',
                              })
                            }}
                          >
                            <PiTrash />
                          </IconButton>
                        </div>
                      </CollapsableField.Trigger>
                      <CollapsableField.Content>
                        <FieldSet.Root>
                          <FieldSet.Header className="sr-only">
                            <FieldSet.Title>
                              {preset.displayName}
                            </FieldSet.Title>
                            <FieldSet.Description>
                              Grundeinstellungen Preset
                            </FieldSet.Description>
                          </FieldSet.Header>
                          <FieldSet.Content>
                            <CustomTemplateStylePresetForm
                              value={preset}
                              styleOptionDefinitions={
                                template?.styleOptionDefinitions || []
                              }
                              onChange={(nextPreset) => {
                                const nextPresets = [...field.state.value]
                                nextPresets[index] = nextPreset
                                field.setValue(nextPresets)
                              }}
                              templateName={templateName}
                            />
                          </FieldSet.Content>
                        </FieldSet.Root>
                      </CollapsableField.Content>
                    </CollapsableField.Root>
                  )
                })
              }}
            </form.Field>

            <form.AppField name="defaultBaseSettingsPresetsByGradeLevel">
              {(field) => (
                <GradeLevelStylePresetSelectorField
                  templateName={templateName}
                  value={field.state.value}
                  onChange={(value) => {
                    field.setValue(value)
                  }}
                  semesterId={semesterId}
                />
              )}
            </form.AppField>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Semester Optionen" />
          <Section.Body>
            <form.Field name="semesterOptionsConfigs">
              {(field) => (
                <TemplateOptionConfigField
                  values={field.state.value}
                  defaultValueMap={
                    resolvedSemesterOptions.layers.definition.effectiveMap
                  }
                  semesterOptionDefinitions={
                    template?.semesterOptionDefinitions || []
                  }
                  onChange={(newValues) => {
                    field.setValue(newValues)
                  }}
                />
              )}
            </form.Field>
          </Section.Body>
        </Section.Root>
      </FormWrapper.Content>

      <FormWrapper.Footer
        hasChanges={hasChanges}
        onSave={async (close) => {
          await form.handleSubmit()
          if (close) {
            closeDetail()
          }
        }}
        onDiscard={() => {
          form.reset()
        }}
      />
    </FormWrapper.Root>
  )
}
