import {
  SelectField,
  type SelectFieldProps,
} from '@repo/ui/components/forms/fields/select.js'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const SelectAppField: FC<{
  label: string
  description?: string
  options: Array<{ value: string; label: string }>
  placeholder: string
  required?: boolean
  orientation?: SelectFieldProps['orientation']
  multiple?: boolean
  className?: string
}> = ({
  options,
  label,
  description,
  placeholder,
  required,
  multiple,
  orientation,
  className,
}) => {
  const field = useFieldContext<string | string[]>()
  const id = useId()

  return (
    <SelectField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      value={field.state.value}
      onChange={(val) => {
        if (multiple) {
          field.setValue(val as string[])
          return
        }

        field.setValue(val[0] || ('' as string))
      }}
      options={options}
      placeholder={placeholder}
      required={required}
      multiple={multiple}
      orientation={orientation}
      className={className}
    />
  )
}
