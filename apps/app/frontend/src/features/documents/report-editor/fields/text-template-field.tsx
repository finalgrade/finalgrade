import type { TextTemplate } from '@repo/api/library/entites/text-template/text-template.js'
import type { TextTemplateOutput } from '@repo/api/library/services/text-templates/dto/output.js'
import { CheckBox } from '@repo/ui/components/forms/inputs/checkbox.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import type { FC } from 'react'
import { first } from 'remeda'
import type { StudentComments } from '../student-detail/form.js'

export const TextTemplatesCategoryField: FC<{
  label: string
  textTemplates: TextTemplateOutput[]
  value: StudentComments
  onChange: (value: StudentComments) => void
  disabled: boolean
}> = ({ label, textTemplates, value, onChange, disabled }) => {
  const selectedTemplates = value.selectedTemplates

  const handleToggleTemplate = (
    templateId: TextTemplate['id'],
    defaultVariantId: string
  ) => {
    const isSelected = selectedTemplates.some(
      (t) => t.templateId === templateId
    )
    const next = isSelected
      ? selectedTemplates.filter((t) => t.templateId !== templateId)
      : [...selectedTemplates, { templateId, variantIds: [defaultVariantId] }]

    onChange({ ...value, selectedTemplates: next })
  }

  const handleVariantChange = (templateId: string, variantIds: string[]) => {
    const next = selectedTemplates.map((t) =>
      t.templateId === templateId ? { ...t, variantIds } : t
    )
    onChange({ ...value, selectedTemplates: next })
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-gray-700">{label}</p>
      <ul className="space-y-2">
        {textTemplates.map((textTemplate) => {
          const variants = textTemplate.variants.map((variant) => ({
            label: variant.displayName,
            value: variant.id,
          }))

          const selected = selectedTemplates.find(
            (t) => t.templateId === textTemplate.id
          )
          const isChecked = !!selected

          return (
            <li key={textTemplate.id} className="flex items-center gap-3">
              <CheckBox
                isChecked={isChecked}
                onChange={() =>
                  handleToggleTemplate(
                    textTemplate.id,
                    first(textTemplate.variants)?.id ?? ''
                  )
                }
                disabled={disabled}
              />
              <span className="flex-1 text-sm">{textTemplate.displayName}</span>

              {variants.length > 1 && (
                <SelectInput
                  placeholder="Variante auswählen"
                  value={
                    first(selected?.variantIds || []) ??
                    first(textTemplate.variants)?.id
                  }
                  options={variants}
                  onChange={([variantId]) =>
                    handleVariantChange(textTemplate.id, [variantId])
                  }
                  disabled={disabled || !isChecked}
                  required
                  multiple={textTemplate.multiSelect}
                />
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
