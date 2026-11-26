import type { FontId } from '@repo/api/library/entites/font/font-id.js'
import { FONT_REGISTRY } from '@repo/template-fonts'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import type { FC } from 'react'

export type FontSelectProps = {
  id?: string
  disabled?: boolean
  value: FontId | null
  onChange: (value: FontId | null) => void
}

const FONT_OPTIONS = FONT_REGISTRY.map((font) => ({
  label: font.id,
  value: font.id,
}))

export const FontSelectInput: FC<FontSelectProps> = ({
  id,
  value,
  onChange,
  disabled,
}) => {
  return (
    <SelectInput
      id={id}
      placeholder="Schriftart auswählen"
      value={value ?? ''}
      onChange={([val]) => onChange((val as FontId) || null)}
      options={FONT_OPTIONS}
      disabled={disabled}
    />
  )
}
