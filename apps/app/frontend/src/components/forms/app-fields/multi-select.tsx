import type { SelectFieldProps } from '@repo/ui/components/forms/fields/select.js'
import { TagSelectorField } from '@repo/ui/components/forms/fields/tag-selector.jsx'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const MultiSelectAppField: FC<{
  label: string
  className?: string
  description?: string
  options: Array<{ value: string; label: string }>
  placeholder: string
  orientation?: SelectFieldProps['orientation']
}> = ({ options, label, description, placeholder, orientation, className }) => {
  const field = useFieldContext<string[]>()
  const id = useId()

  return (
    <TagSelectorField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      options={options}
      placeholder={placeholder}
      orientation={orientation}
      className={className}
    />
  )
}
