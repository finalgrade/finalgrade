import { TextAreaField } from '@repo/ui/components/forms/fields/textarea.js'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const TextAreaAppField: FC<{
  label: string
  description?: string
}> = ({ label, description }) => {
  const field = useFieldContext<string>()
  const id = useId()

  return (
    <TextAreaField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      onBlur={field.handleBlur}
    />
  )
}
