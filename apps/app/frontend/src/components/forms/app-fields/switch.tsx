import { SwitchField } from '@repo/ui/components/forms/fields/switch.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const SwitchAppField: FC<{
  label?: string
  description?: string
  disabled?: boolean
}> = ({ label, description, ...props }) => {
  const field = useFieldContext<boolean>()
  const id = `${field.name}-${useId()}`

  if (!label) {
    return (
      <Switch
        id={id}
        value={field.state.value}
        onChange={field.setValue}
        {...props}
      />
    )
  }

  return (
    <SwitchField
      id={id}
      label={label}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      {...props}
    />
  )
}
