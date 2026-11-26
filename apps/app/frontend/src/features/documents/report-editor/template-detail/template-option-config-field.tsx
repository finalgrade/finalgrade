import type { OptionDefinition } from '@repo/api/library/entites/templates/options/definitions/index.js'
import type { TemplateOptionConfig } from '@repo/api/library/entites/templates/options/option-config.js'
import type {
  OptionValueOverride,
  OptionValueOverrideMap,
} from '@repo/api/library/entites/templates/options/option-override.js'
import { CollapsableField } from '@repo/ui/components/forms/field/collapsable-field.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { DelimiterInputField } from '@repo/ui/components/forms/fields/delimiter.js'
import { SelectField } from '@repo/ui/components/forms/fields/select.js'
import { SwitchField } from '@repo/ui/components/forms/fields/switch.js'
import { ensureArray, getByKey } from '@repo/utils'
import { type FC, useId } from 'react'
import { TextTemplateSelectorField } from '@/components/forms/fields/text-template-selector.js'
import { TemplateOptionField } from '@/components/forms/template-options/template-option-field.jsx'

type TextOptionConfig = Extract<
  TemplateOptionConfig['optionTypeConfig'],
  { type: 'text' }
>

const TextOptionTypeConfigField: FC<{
  value: TextOptionConfig
  onChange: (value: TextOptionConfig) => void
}> = ({ value, onChange }) => {
  const handleChange = (nextValue: Partial<TextOptionConfig>) => {
    onChange({
      ...value,
      ...nextValue,
    })
  }

  const id = useId()

  return (
    <>
      <TextTemplateSelectorField
        id={`${id}-templateNames`}
        label={'Verfügbare Textbausteine'}
        description={
          'Hier kannst du einstellen, welche Textbausteine für diese Option zur Verfügung stehen sollen. Lehrkräfte können dann beim Setzen der Option einen oder mehrere dieser Textbausteine auswählen.'
        }
        value={value.templateNames}
        onChange={(val) => {
          handleChange({
            templateNames: ensureArray(val),
          })
        }}
        multiple
      />

      <DelimiterInputField
        id={`${id}-delimiter`}
        label={'Trennzeichen'}
        description={
          'Hier kannst du einstellen, welches Trennzeichen verwendet werden soll, wenn mehrere Werte für diese Option eingegeben werden. Zum Beispiel könnte eine Lehrkraft die Namen mehrerer Schüler eingeben und diese durch ein Komma trennen.'
        }
        value={value.delimiter ?? ' '}
        onChange={(nextDelimiter) => {
          handleChange({ delimiter: nextDelimiter, type: 'text' })
        }}
      />

      <SelectField
        id={`${id}-placement`}
        label={'Platzierung im generierten Text'}
        required
        placeholder="Delimiter"
        options={[
          {
            label: 'danach',
            value: 'after' satisfies TextOptionConfig['placement'],
          },
          {
            label: 'davor',
            value: 'before' satisfies TextOptionConfig['placement'],
          },
        ]}
        description={
          'Hier kannst du einstellen, ob der Text vor oder nach dem automatisch generierten Text platziert werden soll. Zum Beispiel könnte eine Lehrkraft einstellen, dass der eingegebene Text vor dem automatisch generierten Text platziert werden soll, damit sie z.B. einen Namen vor einem generierten Feedback eingeben kann.'
        }
        value={value.placement ?? 'after'}
        onChange={([nextPlacement]) => {
          handleChange({
            placement: nextPlacement as TextOptionConfig['placement'],
            type: 'text',
          })
        }}
      />

      <SwitchField
        id={`${id}-allowCustomText`}
        label={'Benutzerdefinierten Text erlauben'}
        description={
          'Wenn diese Option aktiviert ist, können Lehrkräfte einen benutzerdefinierten Text eingeben. Wenn diese Option deaktiviert ist, können Lehrkräfte nur Werte eingeben, die durch das Trennzeichen getrennt sind.'
        }
        value={value.allowCustomText}
        onChange={(allowCustomText) => {
          handleChange({
            allowCustomText,
            type: 'text',
          })
        }}
      />
    </>
  )
}

const getDefaultValueOfOptionDefinition = (
  optionDefinition: OptionDefinition
): OptionValueOverride => {
  if (
    optionDefinition.type === 'option-type-parsing-error-fallback' ||
    optionDefinition.type === 'image'
  ) {
    return {
      value: null,
    }
  }

  if (optionDefinition.type === 'subjects') {
    return {
      value: [],
    }
  }

  return {
    value: optionDefinition.defaultValue,
  }
}

export const TemplateOptionConfigField: FC<{
  semesterOptionDefinitions: OptionDefinition[]
  values: TemplateOptionConfig[]
  defaultValueMap: OptionValueOverrideMap
  onChange: (values: TemplateOptionConfig[]) => void
}> = ({ semesterOptionDefinitions, values, defaultValueMap, onChange }) => {
  const children = semesterOptionDefinitions.map((optionDefinition) => {
    const originalDefaultValue =
      getDefaultValueOfOptionDefinition(optionDefinition).value

    const defaultValue =
      getByKey(defaultValueMap, optionDefinition.id)?.value ??
      originalDefaultValue

    const optionDefinitionConfig = values.find(
      (v) => v.optionId === optionDefinition.id
    )

    const value = optionDefinitionConfig?.override
      ? optionDefinitionConfig.override.value
      : originalDefaultValue

    const handleChangeValue = (nextValue: Partial<TemplateOptionConfig>) => {
      const nextValues = values.map((v) => {
        if (v.optionId === optionDefinition.id) {
          return { ...v, ...nextValue, id: optionDefinition.id }
        }
        return v
      })

      onChange(nextValues)
    }

    return (
      <CollapsableField.Root key={optionDefinition.id}>
        <CollapsableField.Trigger>
          <TemplateOptionField
            id={`option-config-${optionDefinition.id}`}
            optionDefinition={optionDefinition}
            value={value}
            defaultValue={defaultValue}
            onChange={(nextDefaultValue) => {
              handleChangeValue({
                override: {
                  value: nextDefaultValue,
                },
              })
            }}
            onReset={() => handleChangeValue({ override: null })}
            canReset
          />
        </CollapsableField.Trigger>
        <CollapsableField.Content>
          <FieldSet.Root orientation="vertical">
            <FieldSet.Header>
              <FieldSet.Title>Optionseinstellungen</FieldSet.Title>
              <FieldSet.Description>
                Hier kannst du weitere Einstellungen für diese Option vornehmen,
                wie z.B. den Geltungsbereich der Option oder spezifische
                Einstellungen für den Optionstyp.
              </FieldSet.Description>
            </FieldSet.Header>
            <FieldSet.Content>
              <SwitchField
                id={`hidden-${optionDefinition.id}`}
                label={'Option ausblenden'}
                description={
                  'Wenn diese Option aktiviert ist, wird die Option in der Lehrkraft-Ansicht ausgeblendet.'
                }
                value={optionDefinitionConfig?.hidden ?? false}
                onChange={(hidden) => {
                  handleChangeValue({ hidden })
                }}
              />

              {optionDefinitionConfig?.optionTypeConfig?.type === 'text' && (
                <TextOptionTypeConfigField
                  value={optionDefinitionConfig.optionTypeConfig}
                  onChange={(nextOptionTypeConfig) => {
                    handleChangeValue({
                      optionTypeConfig: nextOptionTypeConfig,
                    })
                  }}
                />
              )}
            </FieldSet.Content>
          </FieldSet.Root>
        </CollapsableField.Content>
      </CollapsableField.Root>
    )
  })

  return <>{children}</>
}
