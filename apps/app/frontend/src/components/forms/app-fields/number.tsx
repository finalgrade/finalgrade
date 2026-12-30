import { NumberInputField } from '@repo/ui/components/forms/fields/number.js'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const NumberAppField: FC<{
  label: string
  description?: string
  placeholder?: string
  className?: string
  min?: number
  max?: number
  step?: number
}> = ({ label, description, placeholder, className, min, max, step }) => {
  const field = useFieldContext<number>()
  const id = useId()

  const error =
    field.getMeta().errors.length > 0
      ? field.getMeta().errors.join(', ')
      : undefined

  return (
    <NumberInputField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      error={error}
      className={className}
      value={field.state.value.toString()}
      placeholder={placeholder}
      min={min}
      max={max}
      step={step}
      onChange={(val) => field.setValue(val.valueAsNumber)}
      onBlur={field.handleBlur}
    />
  )
}
