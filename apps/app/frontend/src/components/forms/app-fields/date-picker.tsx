import { DatePickerField } from '@repo/ui/components/forms/fields/date-picker.js'
import { DatePicker } from '@repo/ui/components/forms/inputs/date-picker.js'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const DatePickerAppField: FC<{
  label?: string
  description?: string
  disabled?: boolean
  orientation?: 'horizontal' | 'vertical'
}> = ({ label, description, disabled, orientation }) => {
  const field = useFieldContext<string | null>()
  const id = `${field.name}-${useId()}`

  if (!label) {
    return (
      <DatePicker
        id={id}
        value={field.state.value}
        onChange={field.setValue}
        disabled={disabled}
      />
    )
  }

  return (
    <DatePickerField
      id={id}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      orientation={orientation || 'horizontal'}
    />
  )
}
