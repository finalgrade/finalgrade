import {
  TextField,
  type TextFieldProps,
} from '@repo/ui/components/forms/fields/text.js'
import { type FC, type HTMLInputTypeAttribute, useId } from 'react'
import { useFieldContext } from '../context.js'

export const TextAppField: FC<{
  label: string
  description?: string
  placeholder?: string
  className?: string
  orientation?: TextFieldProps['orientation']
  type?: HTMLInputTypeAttribute
}> = ({
  label,
  description,
  placeholder,
  className,
  orientation,
  ...props
}) => {
  const field = useFieldContext<string>()
  const id = useId()

  const error =
    field.state.meta.errors.length > 0
      ? field.state.meta.errors.join(', ')
      : undefined

  return (
    <TextField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      error={error}
      className={className}
      value={field.state.value}
      placeholder={placeholder}
      onChange={field.setValue}
      onBlur={field.handleBlur}
      orientation={orientation}
      {...props}
    />
  )
}
