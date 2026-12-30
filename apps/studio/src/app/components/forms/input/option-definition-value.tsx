import type { Font } from '@repo/api/library/entites/font/font.js'
import type { OptionDefinition } from '@repo/api/library/entites/templates/options/definitions/index.js'
import { DatePicker } from '@repo/ui/components/forms/inputs/date-picker.jsx'
import { NumberInput } from '@repo/ui/components/forms/inputs/number.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { TextInput } from '@repo/ui/components/forms/inputs/text.js'
import type { FC } from 'react'
import { FontSelectInput } from './font-selector.js'

export const OptionDefinitionValueInput: FC<{
  optionDefinition: OptionDefinition
  value: unknown
  onChange: (value: unknown) => void
  id: string
  disabled?: boolean
}> = ({ optionDefinition, id, value, onChange, disabled }) => {
  if (optionDefinition.type === 'boolean') {
    return (
      <Switch
        id={id}
        value={
          value !== undefined && value !== null
            ? Boolean(value)
            : optionDefinition.defaultValue
        }
        onChange={onChange}
        disabled={disabled}
      />
    )
  }

  if (optionDefinition.type === 'text') {
    return (
      <TextInput
        id={id}
        value={(value as string) ?? optionDefinition.defaultValue}
        onChange={onChange}
        disabled={disabled}
      />
    )
  }

  if (optionDefinition.type === 'number') {
    return (
      <NumberInput.Root
        id={id}
        value={
          value === undefined || value === null
            ? optionDefinition.defaultValue.toString()
            : value.toString()
        }
        onChange={(val) => onChange(val.value)}
        min={optionDefinition.min}
        max={optionDefinition.max}
        step={optionDefinition.step}
        disabled={disabled}
      >
        <NumberInput.Input />
      </NumberInput.Root>
    )
  }

  if (optionDefinition.type === 'date') {
    return (
      <DatePicker
        id={id}
        onChange={(val) => onChange(val)}
        disabled={disabled}
        value={(value as string) || optionDefinition.defaultValue}
      />
    )
  }

  if (
    optionDefinition.type === 'single-select' ||
    optionDefinition.type === 'multi-select'
  ) {
    return (
      <SelectInput
        id={id}
        placeholder={optionDefinition.label}
        options={optionDefinition.options.map((opt) => ({
          label: opt.label,
          value: opt.value,
        }))}
        value={(value as string) || optionDefinition.defaultValue}
        onChange={(val) => {
          if (optionDefinition.type === 'multi-select') {
            onChange(val)
            return
          }
          onChange(val[0] || optionDefinition.defaultValue)
        }}
        disabled={disabled}
        required
        multiple={optionDefinition.type === 'multi-select'}
      />
    )
  }

  // if (optionDefinition.type === 'curriculum-item') {
  //   return (
  //     <CurriculumItemSelectInput
  //       id={id}
  //       key={optionDefinition.id}
  //       multiple={optionDefinition.multiple}
  //       value={(value as any) ?? optionDefinition.defaultValue}
  //       onChange={(val) => {
  //         onChange(val)
  //       }}
  //       disabled={disabled}
  //     />
  //   )
  // }

  // if (optionDefinition.type === 'image') {
  //   return (
  //     <FileUploadInput
  //       id={optionDefinition.id}
  //       key={optionDefinition.id}
  //       value={value as any}
  //       onChange={(val) => {
  //         onChange(val)
  //       }}
  //       disabled={disabled}
  //       acceptedMimeTypes={AllowedImageMimetypeSchema.options}
  //     />
  //   )
  // }

  if (optionDefinition.type === 'font') {
    return (
      <FontSelectInput
        id={id}
        value={(value ?? optionDefinition.defaultValue) as Font['id']}
        onChange={(val) => {
          onChange(val)
        }}
        disabled={disabled}
      />
    )
  }

  if (optionDefinition.type === 'option-type-parsing-error-fallback') {
    return (
      <p className="text-gray-500">
        Unsupported option type: {(optionDefinition as any).type}
      </p>
    )
  }
}
