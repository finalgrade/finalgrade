import { DOCUMENT_TEXT_VARIABLES_INFO } from '@repo/api/library/entites/text-template/document-text.js'
import { TextDialogWithInputField } from '@repo/ui/components/forms/fields/text-dialog-with-input.jsx'
import { type FC, useId } from 'react'
import { useFieldContext } from '../context.js'

export const DocumentCommentInfo = () => {
  return (
    <dl className="space-y-4">
      {Object.entries(DOCUMENT_TEXT_VARIABLES_INFO).map(([key, value]) => {
        if (!value) {
          return null
        }

        return (
          <div key={key} className="flex gap-2">
            <dt className="w-1/2 text-gray-500">{`{{ ${key} }}`}</dt>
            <dd key={key} className="w-1/2 space-y-2">
              <div className="text-sm font-semibold">{value.label}</div>
              <div className="text-sm text-gray-500">{value.description}</div>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

export const DocumentCommentAppField: FC<{
  label: string
  subtitle: string
  placeholder?: string
  description?: string
  disabled?: boolean
}> = ({ label, description, subtitle, placeholder, disabled }) => {
  const field = useFieldContext<string>()
  const id = useId()

  return (
    <TextDialogWithInputField
      id={`${field.name}-${id}`}
      label={label}
      title={label}
      subtitle={subtitle}
      description={description}
      value={field.state.value}
      onChange={field.setValue}
      disabled={disabled}
      placeholder={placeholder}
      info={<DocumentCommentInfo />}
    />
  )
}
