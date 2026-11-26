import type { User } from '@repo/api/library/entites/user/user.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { useLiveQuery } from '@tanstack/react-db'
import type { FC } from 'react'
import { userCollection } from '@/api/db/user.js'

export type UserSelectProps = {
  id?: string
  disabled?: boolean
  value: User['id'] | null
  onChange: (value: User['id'] | null) => void
  required?: boolean
}

export const UserSelectInput: FC<UserSelectProps> = ({
  id,
  value,
  onChange,
  disabled,
  required,
}) => {
  const { data: users = [] } = useLiveQuery((q) =>
    q.from({ user: userCollection }).select(({ user }) => ({
      id: user.id,
      name: user.name,
    }))
  )

  return (
    <SelectInput
      id={id}
      placeholder="Benutzer auswählen"
      value={value ?? ''}
      onChange={([val]) => onChange((val as User['id']) || null)}
      options={users.map((u) => ({
        label: u.name,
        value: u.id,
      }))}
      disabled={disabled}
      required={required}
    />
  )
}
