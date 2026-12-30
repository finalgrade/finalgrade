import type { OptionDefinition } from '@repo/api/library/entites/templates/options/definitions/index.js'
import type { OptionId } from '@repo/api/library/entites/templates/options/option-id.js'
import type { OptionValueOverrideMap } from '@repo/api/library/entites/templates/options/option-override.js'
import { Field } from '@repo/ui/components/forms/field/index.js'
import { getByKey } from '@repo/utils'
import { produce } from 'immer'
import { type FC, useCallback, useId } from 'react'
import { type OptionVisibilityValues, optionIsVisble } from './helper.js'
import { TemplateOptionValueInput } from './template-option-input.jsx'

export const TemplateOptionField: FC<{
  id: string
  optionDefinition: OptionDefinition
  value: unknown
  defaultValue: unknown
  onChange: (value: unknown) => void
  onReset?: () => void
  canReset?: boolean
  disabled?: boolean
}> = ({
  id,
  optionDefinition,
  value,
  defaultValue,
  onChange,
  onReset,
  canReset,
  disabled,
}) => {
  const orientation =
    optionDefinition.type === 'boolean' ||
    optionDefinition.type === 'font' ||
    optionDefinition.type === 'number'
      ? ('horizontal' as const)
      : ('vertical' as const)

  return (
    <Field.Root orientation={orientation}>
      <Field.Content>
        <Field.Label>{optionDefinition.label}</Field.Label>
        <Field.Description>{optionDefinition.description}</Field.Description>
      </Field.Content>
      <Field.Input
        canReset={canReset}
        onReset={onReset}
        resetDisabled={disabled || value === defaultValue}
      >
        <TemplateOptionValueInput
          id={id}
          optionDefinition={optionDefinition}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      </Field.Input>
    </Field.Root>
  )
}

export const TemplateOptionMapField: FC<{
  optionDefinitions: OptionDefinition[]
  defaultValueMap: OptionValueOverrideMap
  value: OptionValueOverrideMap
  onChange: (values: OptionValueOverrideMap) => void
  canReset?: boolean
  disabled?: boolean
  visibilityFilterValues?: OptionVisibilityValues
}> = ({
  optionDefinitions,
  value,
  defaultValueMap,
  canReset,
  onChange,
  disabled = false,
  visibilityFilterValues,
}) => {
  const instanceId = useId()

  const handleChange = useCallback(
    (id: OptionId, val: unknown, action: 'set' | 'delete' = 'set') => {
      const nextValues: OptionValueOverrideMap = produce(value, (draft) => {
        if (action === 'delete' || val === null || val === undefined) {
          delete draft[id]
        } else {
          draft[id] = { value: val }
        }
      })

      onChange(nextValues)
    },
    [onChange, value]
  )

  return (
    <ul className="space-y-4">
      {optionDefinitions.map((option) => {
        const defaultOptionValue = getByKey(defaultValueMap, option.id)?.value
        const optionValue =
          getByKey(value, option.id)?.value ?? defaultOptionValue

        const isVisible = visibilityFilterValues
          ? optionIsVisble(option.visibility, visibilityFilterValues)
          : true

        return (
          <li key={option.id} className={isVisible ? '' : 'hidden'}>
            <TemplateOptionField
              id={`${instanceId}-${option.id}`}
              optionDefinition={option}
              value={optionValue}
              defaultValue={defaultOptionValue}
              onChange={(val) => {
                if (val === defaultOptionValue) {
                  handleChange(option.id, null, 'delete')
                  return
                }
                handleChange(option.id, val)
              }}
              onReset={() => handleChange(option.id, null, 'delete')}
              canReset={canReset}
              disabled={disabled}
            />
          </li>
        )
      })}
    </ul>
  )
}
