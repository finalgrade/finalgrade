import { Field, type FieldInputProps } from '../field/index.js'
import type { FieldCommonProps } from '../field/types.js'
import { DatePicker, type DatePickerProps } from '../inputs/date-picker.js'

export type DatePickerFieldProps = DatePickerProps &
  FieldCommonProps &
  FieldInputProps

export function DatePickerField({
  id,
  label,
  description,
  error,
  className,
  orientation,
  canReset,
  onReset,
  resetDisabled,
  ...inputProps
}: DatePickerFieldProps) {
  const descId = description ? `${id}-desc` : undefined
  const errId = error ? `${id}-err` : undefined

  return (
    <Field.Root className={className} orientation={orientation}>
      <Field.Content>
        <Field.Label htmlFor={id}>{label}</Field.Label>
        {description && (
          <Field.Description id={descId}>{description}</Field.Description>
        )}
        {error && <Field.Error id={errId}>{error}</Field.Error>}
      </Field.Content>
      <Field.Input
        canReset={canReset}
        onReset={onReset}
        resetDisabled={resetDisabled}
      >
        <DatePicker id={id} className="w-full" {...inputProps} />
      </Field.Input>
    </Field.Root>
  )
}
