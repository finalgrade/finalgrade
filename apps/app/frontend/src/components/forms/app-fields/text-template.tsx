import type { Template } from '@repo/api/library/entites/templates/template.js'
import type { TextFieldProps } from '@repo/ui/components/forms/fields/text.js'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'
import { TextTemplateSelectorField } from '../fields/text-template-selector.js'

export const TextTemplateSelectorAppField: FC<{
  label: string
  description?: string
  className?: string
  orientation?: TextFieldProps['orientation']
  multiple?: boolean
  placeholder?: string
}> = ({
  label,
  description,
  className,
  orientation,
  multiple,
  placeholder,
}) => {
  const field = useFieldContext<Template['name'] | Template['name'][]>()
  const id = useId()

  const error =
    field.getMeta().errors.length > 0
      ? field.getMeta().errors.join(', ')
      : undefined

  return (
    <TextTemplateSelectorField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      error={error}
      className={className}
      value={field.state.value as any}
      onChange={field.setValue}
      orientation={orientation}
      multiple={multiple}
      placeholder={placeholder}
    />
  )
}
