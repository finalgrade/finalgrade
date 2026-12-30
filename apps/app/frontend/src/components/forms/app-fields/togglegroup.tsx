import type { SelectFieldProps } from '@repo/ui/components/forms/fields/select.js'
import { ToggleGroupField } from '@repo/ui/components/forms/fields/toggle-group.jsx'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const ToggleGroupAppField: FC<{
  label: string
  description?: string
  options: Array<{ value: string; label: string }>
  placeholder: string
  required?: boolean
  orientation?: SelectFieldProps['orientation']
  className?: string
  multiple?: boolean
}> = ({
  options,
  label,
  description,
  required,
  orientation,
  className,
  multiple = false,
}) => {
  const field = useFieldContext<string[]>()
  const id = useId()

  return (
    <ToggleGroupField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      value={field.state.value}
      onChange={(val) => {
        field.setValue(val)
      }}
      type={multiple ? 'multiple' : 'single'}
      options={options}
      required={required}
      orientation={orientation}
      className={className}
    />
  )
}
