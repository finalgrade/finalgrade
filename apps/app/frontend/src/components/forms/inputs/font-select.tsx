import type { FontId } from '@repo/api/library/entites/font/font-id.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { useLiveQuery } from '@tanstack/react-db'
import type { FC } from 'react'
import { fontCollection } from '@/api/db/font.js'

export type FontSelectProps = {
  id?: string
  disabled?: boolean
  value: FontId | null
  onChange: (value: FontId | null) => void
}

export const FontSelectInput: FC<FontSelectProps> = ({
  id,
  value,
  onChange,
  disabled,
}) => {
  const { data: fonts = [] } = useLiveQuery((q) =>
    q
      .from({ font: fontCollection })
      .select(({ font }) => ({
        label: font.family,
        value: font.id,
      }))
      .orderBy(({ font }) => font.family, 'asc')
  )

  return (
    <SelectInput
      id={id}
      placeholder="Schriftart auswählen"
      value={value ?? ''}
      onChange={([val]) => onChange((val as FontId) || null)}
      options={fonts}
      disabled={disabled}
    />
  )
}
