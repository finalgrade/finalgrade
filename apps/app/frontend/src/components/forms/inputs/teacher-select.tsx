import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { useLiveQuery } from '@tanstack/react-db'
import type { FC } from 'react'
import { teacherCollection } from '@/api/db/teacher.js'

export type TeacherSelectProps = {
  id?: string
  disabled?: boolean
  value: Teacher['id'][]
  onChange: (value: Teacher['id'][]) => void
  multiple?: boolean
  required?: boolean
}

export const TeacherSelectInput: FC<TeacherSelectProps> = ({
  id,
  value,
  onChange,
  disabled,
  multiple,
  required,
}) => {
  const { data: teachers = [] } = useLiveQuery((q) =>
    q.from({ teacher: teacherCollection }).select(({ teacher }) => ({
      firstName: teacher.firstName,
      id: teacher.id,
      lastName: teacher.lastName,
    }))
  )

  return (
    <SelectInput
      id={id}
      placeholder="Lehrkraft auswählen"
      value={value ?? ''}
      onChange={(val: Teacher['id'][]) => {
        onChange(val)
      }}
      options={teachers.map((t) => ({
        label: `${t.firstName} ${t.lastName}`,
        value: t.id,
      }))}
      disabled={disabled}
      multiple={multiple}
      required={required}
    />
  )
}
