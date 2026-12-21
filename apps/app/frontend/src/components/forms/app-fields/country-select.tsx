import type { CountryCode } from '@repo/utils'
import type { FC } from 'react'
import { useFieldContext } from '../context.js'
import { CountrySelectField } from '../fields/country-select.jsx'

export const CountrySelectAppField: FC<{
  label: string
  description?: string
}> = ({ label, description }) => {
  const field = useFieldContext<CountryCode | null>()

  return (
    <CountrySelectField
      id={field.name}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
    />
  )
}
