import { SwitchField } from '@repo/ui/components/forms/fields/switch.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import type { FC } from 'react'
import { useFieldContext } from '../context.js'

export const SwitchAppField: FC<{
  label?: string
  description?: string
  disabled?: boolean
}> = ({ label, description, ...props }) => {
  const field = useFieldContext<boolean>()

  if (!label) {
    return (
      <Switch
        id={field.name}
        value={field.state.value}
        onChange={field.setValue}
        {...props}
      />
    )
  }

  return (
    <SwitchField
      id={field.name}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      {...props}
    />
  )
}
