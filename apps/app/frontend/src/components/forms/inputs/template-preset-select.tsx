import type {
  CustomTemplateStylePresetId,
  TemplateStylePresetIdentifier,
} from '@repo/api/library/entites/templates/style-presets/custom-style-preset.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { type FC, useMemo } from 'react'
import { templateCollection } from '@/api/db/template.js'

export type TemplateStylePresetSelectProps = {
  id?: string
  templateName: Template['name']
  value: TemplateStylePresetIdentifier
  onChange: (value: TemplateStylePresetIdentifier) => void
  required?: boolean
}

export const TemplateStylePresetSelect: FC<TemplateStylePresetSelectProps> = ({
  templateName,
  id,
  required,
  onChange,
  value,
}) => {
  const { data: template } = useLiveQuery({
    query: (q) =>
      q
        .from({
          t: templateCollection,
        })
        .where(({ t }) => eq(t.name, templateName))
        .findOne()
        .select(({ t }) => ({
          config: t.config,
          displayName: t.displayName,
          name: t.name,
          presets: t.stylePresets,
        })),
  })

  const stylePresets = useMemo(() => {
    const presets: Array<{
      value: TemplateStylePresetIdentifier
      label: string
    }> = []

    template?.presets.forEach((preset) => {
      presets.push({
        label: preset.displayName,
        value: preset.name,
      })
    })

    template?.config.customPresets.forEach((preset) => {
      presets.push({
        label: preset.displayName,
        value: preset.id,
      })
    })

    return presets
  }, [template])

  return (
    <SelectInput
      id={id}
      value={value}
      onChange={([val]) => {
        onChange(val as CustomTemplateStylePresetId)
      }}
      options={stylePresets}
      placeholder="Preset auswählen"
      required={required}
    />
  )
}
