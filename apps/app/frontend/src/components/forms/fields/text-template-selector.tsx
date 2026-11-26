import type { Template } from '@repo/api/library/entites/templates/template.js'
import type { FieldCommonProps } from '@repo/ui/components/forms/field/types.js'
import { TagSelectorField } from '@repo/ui/components/forms/fields/tag-selector.js'
import { ensureArray } from '@repo/utils'
import { useLiveQuery } from '@tanstack/react-db'
import type { FC } from 'react'
import { textTemplateCollection } from '@/api/db/text-template.js'

interface TextTemplateSingleSelectorProps {
  value: Template['name']
  onChange?: (value: Template['name']) => void
}

interface TextTemplateMultiSelectorProps {
  value: Template['name'][]
  onChange?: (value: Template['name'][]) => void
}

export type TextTemplateSelectorProps =
  | (TextTemplateSingleSelectorProps & { multiple?: false })
  | (TextTemplateMultiSelectorProps & { multiple: true })

export const TextTemplateSelectorField: FC<
  TextTemplateSelectorProps & {
    placeholder?: string
  } & FieldCommonProps
> = ({ value, onChange, multiple, ...props }) => {
  const { data: textTemplates = [] } = useLiveQuery((q) =>
    q.from({
      t: textTemplateCollection,
    })
  )

  const val = ensureArray(value)

  return (
    <TagSelectorField
      value={val}
      onChange={(newValue) => {
        if (multiple) {
          onChange?.(newValue as Template['name'][])
        } else {
          onChange?.((newValue[0] || '') as Template['name'])
        }
      }}
      options={textTemplates.map((t) => ({
        label: t.displayName,
        value: t.id,
      }))}
      {...props}
    />
  )
}
