import { NumberInputField } from '@repo/ui/components/forms/fields/number.js'
import type { FC } from 'react'
import { useFieldContext } from '../context.js'

export const NumberAppField: FC<{
  label: string
  description?: string
  placeholder?: string
  className?: string
}> = ({ label, description, placeholder, className }) => {
  const field = useFieldContext<number>()

  const error =
    field.getMeta().errors.length > 0
      ? field.getMeta().errors.join(', ')
      : undefined

  return (
    <NumberInputField
      id={field.name}
      label={label}
      description={description}
      error={error}
      className={className}
      value={field.state.value.toString()}
      placeholder={placeholder}
      onChange={(val) => field.setValue(val.valueAsNumber)}
      onBlur={field.handleBlur}
    />
  )
}
