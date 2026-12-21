import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { COUNTRIES, type CountryCode } from '@repo/utils'
import type { FC } from 'react'

export type CountrySelectProps = {
  id?: string
  disabled?: boolean
  value: CountryCode | null
  onChange: (value: CountryCode | null) => void
  required?: boolean
}

const COUNTRY_OPTIONS = Object.entries(COUNTRIES).map(([value, label]) => ({
  label,
  value: value as CountryCode,
})).sort((a, b) => a.label.localeCompare(b.label))

export const CountrySelectInput: FC<CountrySelectProps> = ({
  value,
  onChange,
  ...props
}) => {
  return (
    <SelectInput
      placeholder="Land auswählen"
      value={value ?? null}
      onChange={([val]) => onChange((val as CountryCode) || null)}
      options={COUNTRY_OPTIONS}
      {...props}
    />
  )
}
