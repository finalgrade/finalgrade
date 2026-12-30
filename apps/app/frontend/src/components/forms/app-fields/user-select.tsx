import type { User } from '@repo/api/library/entites/user/user.js'
import type { SelectFieldProps } from '@repo/ui/components/forms/fields/select.jsx'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'
import { UserSelectField } from '../fields/user-select.js'

export const UserSelectAppField: FC<{
  label: string
  description?: string
  required?: boolean
  orientation?: SelectFieldProps['orientation']
  disabled?: boolean
}> = ({ label, description, required, orientation, disabled }) => {
  const field = useFieldContext<User['id'] | null>()
  const id = useId()

  return (
    <UserSelectField
      id={`${field.name}-${id}`}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      required={required}
      orientation={orientation}
      disabled={disabled}
    />
  )
}
