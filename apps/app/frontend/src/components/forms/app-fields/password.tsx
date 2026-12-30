import { passwordValidator } from '@repo/api/library/services/user/password-validator.js'
import {
  TextField,
  type TextFieldProps,
} from '@repo/ui/components/forms/fields/text.js'
import { PasswordValidator } from '@repo/ui/components/password-validator.jsx'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const PasswordAppField: FC<{
  label: string
  description?: string
  className?: string
  orientation?: TextFieldProps['orientation']
  checkStrength?: boolean
}> = ({
  label,
  description,
  className,
  orientation,
  checkStrength = true,
  ...props
}) => {
  const field = useFieldContext<string>()
  const id = useId()

  const error =
    field.getMeta().errors.length > 0
      ? field.getMeta().errors.join(', ')
      : undefined

  return (
    <>
      <TextField
        id={`${field.name}-${id}`}
        label={label}
        description={description}
        error={error}
        className={className}
        value={field.state.value}
        placeholder="Passwort eingeben"
        onChange={field.setValue}
        onBlur={field.handleBlur}
        orientation={orientation}
        type="password"
        {...props}
      />
      {checkStrength && (
        <PasswordValidator
          password={field.state.value}
          passwordValidator={passwordValidator}
        />
      )}
    </>
  )
}
