import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { TemplateStylePresetIdentifier } from '@repo/api/library/entites/templates/style-presets/custom-style-preset.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { Field } from '@repo/ui/components/forms/field/index.jsx'
import type { SelectFieldProps } from '@repo/ui/components/forms/fields/select.js'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'
import { TemplateStylePresetSelect } from '../inputs/template-preset-select.jsx'

export const TemplateStylePresetSelectAppField: FC<{
  label: string
  description?: string
  templateName: Template['name']
  required?: boolean
  orientation?: SelectFieldProps['orientation']
  semesterId: Semester['id'] | null
}> = ({
  templateName,
  label,
  description,
  required,
  orientation,
  semesterId,
}) => {
  const field = useFieldContext<TemplateStylePresetIdentifier>()

  const id = `${field.name}-${useId()}`

  return (
    <Field.Root orientation={orientation}>
      <Field.Content>
        <Field.Label htmlFor={id}>{label}</Field.Label>
        {description && <Field.Description>{description}</Field.Description>}
      </Field.Content>
      <Field.Input>
        <TemplateStylePresetSelect
          id={id}
          templateName={templateName}
          required={required}
          onChange={field.setValue}
          value={field.state.value}
          semesterId={semesterId}
        />
      </Field.Input>
    </Field.Root>
  )
}
