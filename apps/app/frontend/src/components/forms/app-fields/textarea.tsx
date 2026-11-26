import { TextAreaField } from '@repo/ui/components/forms/fields/textarea.js'
import type { FC } from 'react'
import { useFieldContext } from '../context.js'

export const TextAreaAppField: FC<{
  label: string
  description?: string
}> = ({ label, description }) => {
  const field = useFieldContext<string>()

  return (
    <TextAreaField
      id={field.name}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      onBlur={field.handleBlur}
    />
  )
}
