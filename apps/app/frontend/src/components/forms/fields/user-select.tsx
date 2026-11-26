import type { User } from '@repo/api/library/entites/user/user.js'
import {
  SelectField,
  type SelectFieldProps,
} from '@repo/ui/components/forms/fields/select.jsx'
import { useLiveQuery } from '@tanstack/react-db'
import type { FC } from 'react'
import { userCollection } from '@/api/db/user.js'

export type UserSelectFieldProps = {
  id: string
  label: string
  description?: string
  value: User['id'] | null
  onChange: (value: User['id'] | null) => void
  required?: boolean
  orientation?: SelectFieldProps['orientation']
  disabled?: boolean
}

export const UserSelectField: FC<UserSelectFieldProps> = ({
  id,
  label,
  description,
  value,
  onChange,
  required,
  orientation,
  disabled,
}) => {
  const { data: users = [] } = useLiveQuery((q) =>
    q.from({ user: userCollection }).select(({ user }) => ({
      id: user.id,
      name: user.name,
    }))
  )

  const options = users.map((u) => ({
    label: u.name,
    value: u.id,
  }))

  return (
    <SelectField
      id={id}
      label={label}
      description={description}
      placeholder="Benutzer auswählen"
      value={(value ?? '') as string}
      onChange={(val) => onChange((val[0] as User['id']) || null)}
      options={options}
      disabled={disabled}
      required={required}
      orientation={orientation}
    />
  )
}
