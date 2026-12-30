import { TextDialogWithInputField } from '@repo/ui/components/forms/fields/text-dialog-with-input.jsx'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const TextDialogAppField: FC<{
  label: string
  subtitle: string
  placeholder?: string
  info?: string
  description?: string
  disabled?: boolean
}> = ({ label, description, subtitle, placeholder, info, disabled }) => {
  const field = useFieldContext<string>()
  const id = useId()

  return (
    <TextDialogWithInputField
      id={`${field.name}-${id}`}
      label={label}
      title={label}
      subtitle={subtitle}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      disabled={disabled}
      placeholder={placeholder}
      info={info}
    />
  )
}
