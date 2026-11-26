import type { OptionDefinition } from '@repo/api/library/entites/templates/options/definitions/index.js'
import type { CustomTemplateStylePreset } from '@repo/api/library/entites/templates/style-presets/custom-style-preset.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { TextField } from '@repo/ui/components/forms/fields/text.js'
import type { FC } from 'react'
import { useStyleOptionsResolver } from '@/api/template-hooks.js'
import { TemplateOptionMapField } from '@/components/forms/template-options/template-option-field.jsx'

export const CustomTemplateStylePresetForm: FC<{
  value: CustomTemplateStylePreset
  styleOptionDefinitions: OptionDefinition[]
  onChange: (value: CustomTemplateStylePreset) => void
  templateName: Template['name']
}> = ({ value, styleOptionDefinitions, onChange, templateName }) => {
  const { resolvedStyleOptions } = useStyleOptionsResolver(templateName)

  return (
    <>
      <TextField
        id={`base-settings-preset-${value.id}-display-name`}
        label="Titel"
        value={value.displayName}
        onChange={(displayName) => {
          onChange({ ...value, displayName })
        }}
      />
      <TemplateOptionMapField
        value={value.styleOptionValueMap}
        defaultValueMap={resolvedStyleOptions.layers.template.effectiveMap}
        optionDefinitions={styleOptionDefinitions}
        onChange={(styleOptionValueMap) => {
          onChange({ ...value, styleOptionValueMap })
        }}
        canReset
      />
    </>
  )
}
