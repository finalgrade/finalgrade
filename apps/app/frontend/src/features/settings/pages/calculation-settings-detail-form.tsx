import {
  ASSESSMENT_TYPE_DISPLAY_NAME_MAP,
  type AssessmentType,
  AssessmentTypeSchema,
} from '@repo/api/library/entites/assessment/assessment-type.js'
import {
  type CalculationConfig,
  type RoundingMethod,
  RoundingMethodSchema,
} from '@repo/api/library/entites/calculation-settings/calculation-config.js'
import { DEFAULT_CALCULATION_CONFIG } from '@repo/api/library/entites/calculation-settings/default-calculation-settings.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Button } from '@repo/ui/components/button.js'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { PopoverList } from '@repo/ui/components/popover-list.js'
import { Section } from '@repo/ui/components/section.js'
import { createNanoId } from '@repo/utils'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { useSelector } from '@tanstack/react-store'
import { PiPlus, PiTrash } from 'react-icons/pi'
import { calculationSettingsCollection } from '@/api/db/calculation-settings.js'
import { useAppForm } from '@/components/forms/form.js'
import { CalculationWeightPicker } from '../components/calculation-weight-picker.jsx'
import { Page } from '../components/page-components.js'
import { useSettingsHashRouter } from '../hash-router.js'

const roundingMethodLabel: Record<RoundingMethod, string> = {
  ceil: 'Aufrunden',
  floor: 'Abrunden',
  nearest: 'Nächstliegende Zahl',
  none: 'Keine Rundung',
}

const roundingModeOptions = RoundingMethodSchema.options.map((option) => ({
  label: roundingMethodLabel[option],
  value: option,
}))

export const CalculationSettingsDetailPage = () => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)

  const calculationSettingsId = useSettingsHashRouter((s) =>
    s.getPageDetail('calculation-settings')
  )

  const { data: calculationSetting } = useLiveQuery({
    query: (q) =>
      q
        .from({ c: calculationSettingsCollection })
        .where(({ c }) => eq(c.id, calculationSettingsId))
        .findOne(),
  })

  const form = useAppForm({
    defaultValues: {
      allowSuffixes:
        calculationSetting?.config.suffixes.allowInput ??
        DEFAULT_CALCULATION_CONFIG.suffixes.allowInput,
      categories: Object.entries(
        calculationSetting?.config.categories || {}
      ).map(([assessmentType, category]) => ({
        ...category,
        assessmentType: assessmentType as AssessmentType,
      })),
      countedAssessmentType:
        calculationSetting?.config.countedAssessmentType || 'default',
      displayName: calculationSetting?.displayName || '',
      roundingMethod:
        calculationSetting?.config.rounding.method ||
        DEFAULT_CALCULATION_CONFIG.rounding.method,
      roundingPrecision:
        calculationSetting?.config.rounding.decimalPlaces.toString() ||
        DEFAULT_CALCULATION_CONFIG.rounding.decimalPlaces.toString(),
      suffixesAffectCalculation:
        calculationSetting?.config.suffixes.affectCalculation ??
        DEFAULT_CALCULATION_CONFIG.suffixes.affectCalculation,
    },
    onSubmit: async ({ value }) => {
      if (!calculationSettingsId) {
        console.error('Calculation settings ID is missing')
        return
      }
      calculationSettingsCollection.update(calculationSettingsId, (draft) => {
        draft.displayName = value.displayName
        draft.config.rounding.method = value.roundingMethod
        draft.config.rounding.decimalPlaces = Number(value.roundingPrecision)
        draft.config.suffixes.allowInput = value.allowSuffixes
        draft.config.suffixes.affectCalculation =
          value.suffixesAffectCalculation
        draft.config.categories = value.categories.reduce(
          (acc, category) => {
            acc[category.assessmentType] = category
            return acc
          },
          {} as CalculationConfig['categories']
        )
        draft.config.countedAssessmentType =
          value.countedAssessmentType || 'default'
      })

      form.reset()
    },
  })

  const calculationConfigAssessmentTypes = useSelector(form.store, (state) => {
    const allAssessmentTypes = AssessmentTypeSchema.options
    return allAssessmentTypes.filter(
      (assessmentType) =>
        !state.values.categories.some(
          (c) => c.assessmentType === assessmentType
        )
    )
  })

  return (
    <Page.Root>
      <Page.Header
        title={`${calculationSetting?.displayName}`}
        description="Hier kannst du die Berechnungseinstellungen für die Dokument-Generierung bearbeiten"
      />
      <Page.Content>
        <Section.Root>
          <Section.Header title="Allgemein" />

          <Section.Body>
            <form.AppField name="displayName">
              {(field) => <field.TextInput label="Titel" placeholder="Titel" />}
            </form.AppField>
            <form.AppField name="allowSuffixes">
              {(field) => (
                <field.Switch
                  label="Erlaube Suffixe"
                  description="Noten können mit +/- gekennzeichnet werden"
                />
              )}
            </form.AppField>
            <form.AppField name="suffixesAffectCalculation">
              {(field) => (
                <field.Switch
                  label="Suffixe beeinflussen Berechnung"
                  description="Suffixe werden mit .25 bzw. -0.25 auf die Note addiert bzw. subtrahiert"
                />
              )}
            </form.AppField>
            <form.AppField name="roundingMethod">
              {(field) => (
                <field.Select
                  label="Rundungsschema"
                  description="Das Rundungsschema bestimmt, wie die Noten gerundet werden."
                  options={roundingModeOptions}
                  placeholder="Methode auswählen"
                  required
                />
              )}
            </form.AppField>

            <form.AppField name="roundingPrecision">
              {(field) => (
                <field.Select
                  label="Nachkommastellen"
                  description="Die Anzahl der Nachkommastellen, auf die gerundet wird."
                  options={[1, 2, 3].map((n) => ({
                    label: `${n} Nachkommastellen`,
                    value: n.toString(),
                  }))}
                  placeholder="Anzahl auswählen"
                  required
                />
              )}
            </form.AppField>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Header title="Kategorien">
            <PopoverList.Root>
              <PopoverList.Trigger label="Kategorie hinzufügen">
                <PiPlus />
              </PopoverList.Trigger>

              <PopoverList.Content>
                {calculationConfigAssessmentTypes.length === 0 && (
                  <PopoverList.Empty>
                    Keine weiteren Kategorien verfügbar
                  </PopoverList.Empty>
                )}

                {calculationConfigAssessmentTypes.map((assessmentType) => {
                  return (
                    <PopoverList.Item
                      key={assessmentType}
                      onClick={() => {
                        form.setFieldValue('categories', (prev) => {
                          const next = [...prev]
                          next.push({
                            assessmentType,
                            displayName:
                              ASSESSMENT_TYPE_DISPLAY_NAME_MAP[assessmentType],
                            id: createNanoId(),
                            locked: false,
                            weights: [
                              {
                                minCount: 0,
                                weight: 1,
                              },
                            ],
                          })
                          return next
                        })
                      }}
                    >
                      {ASSESSMENT_TYPE_DISPLAY_NAME_MAP[assessmentType]}
                    </PopoverList.Item>
                  )
                })}
              </PopoverList.Content>
            </PopoverList.Root>
          </Section.Header>
          <Section.Body>
            <form.Field name="categories" mode="array">
              {(field) => {
                return (
                  <div className="space-y-4">
                    {field.state.value.map((categoryValue, i) => {
                      return (
                        // biome-ignore lint/suspicious/noArrayIndexKey: recommended by tanstack form for array fields
                        <div key={i}>
                          <div className="rounded-sm border border-gray-200 p-4">
                            <div className="mb-4 flex items-center justify-between gap-2">
                              <h3 className="font-semibold">
                                {categoryValue.displayName ||
                                  ASSESSMENT_TYPE_DISPLAY_NAME_MAP[
                                    categoryValue.assessmentType
                                  ]}
                              </h3>
                              <IconButton
                                label="Kategorie löschen"
                                onClick={() => field.removeValue(i)}
                                disabled={
                                  categoryValue.assessmentType === 'default'
                                }
                              >
                                <PiTrash />
                              </IconButton>
                            </div>
                            <div className="flex items-start gap-4">
                              <form.AppField
                                name={`categories[${i}].displayName`}
                              >
                                {(subField) => {
                                  return (
                                    <subField.TextInput
                                      label={'Titel'}
                                      placeholder={
                                        ASSESSMENT_TYPE_DISPLAY_NAME_MAP[
                                          categoryValue.assessmentType
                                        ]
                                      }
                                      className="w-1/3"
                                    />
                                  )
                                }}
                              </form.AppField>
                              <form.AppField name={`categories[${i}].weights`}>
                                {(subField) => {
                                  return (
                                    <CalculationWeightPicker
                                      value={subField.state.value}
                                      onChange={(next) => {
                                        return subField.setValue(next)
                                      }}
                                    />
                                  )
                                }}
                              </form.AppField>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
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
                if (!calculationSettingsId) {
                  return
                }

                showAlertDialog({
                  confirmText: 'Löschen',
                  description:
                    'Möchtest du diese Berechnungseinstellung wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.',

                  onConfirm: () => {
                    calculationSettingsCollection.delete(calculationSettingsId)
                    navigateTo({ page: 'calculation-settings' })
                  },
                  title: 'Berechnungseinstellung löschen',
                })
              }}
            >
              Berechnungseinstellung löschen
            </Button>
          </Section.Body>
        </Section.Root>
      </Page.Content>

      <Page.Footer form={form as any} />
    </Page.Root>
  )
}
