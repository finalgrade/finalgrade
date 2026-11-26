import { DelimiterInputField } from '@repo/ui/components/forms/fields/delimiter.js'
import type { FC } from 'react'
import { useFieldContext } from '../context.js'

export const DelimiterInputAppField: FC<{
  label: string
  description?: string
  className?: string
}> = ({ label, description, className }) => {
  const field = useFieldContext<string>()

  return (
    <DelimiterInputField
      id={field.name}
      label={label}
      description={description}
      className={className}
      value={field.state.value}
      onChange={field.setValue}
    />
  )
}
