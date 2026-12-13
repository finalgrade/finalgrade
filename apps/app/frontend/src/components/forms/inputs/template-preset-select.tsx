import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type {
  CustomTemplateStylePresetId,
  TemplateStylePresetIdentifier,
} from '@repo/api/library/entites/templates/style-presets/custom-style-preset.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { type FC, useMemo } from 'react'
import { templateCollection } from '@/api/db/template.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { useTemplateSemester } from '@/api/template-hooks.js'

export type TemplateStylePresetSelectProps = {
  id?: string
  templateName: Template['name']
  value: TemplateStylePresetIdentifier
  onChange: (value: TemplateStylePresetIdentifier) => void
  required?: boolean
  semesterId: Semester['id'] | null
}

export const TemplateStylePresetSelect: FC<TemplateStylePresetSelectProps> = ({
  templateName,
  id,
  required,
  onChange,
  value,
  semesterId,
}) => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: template } = useLiveQuery({
    query: (q) =>
      q
        .from({
          t: templateCollection,
        })
        .where(({ t }) =>
          and(
            eq(t.name, templateName),
            eq(t.semesterId, semesterId),
            eq(t.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .findOne()
        .select(({ t }) => ({
          displayName: t.displayName,
          name: t.name,
          presets: t.stylePresets,
        })),
  })

  const { data: templateSemester } = useTemplateSemester({
    templateName,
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

    templateSemester?.config.customPresets.forEach((preset) => {
      presets.push({
        label: preset.displayName,
        value: preset.id,
      })
    })

    return presets
  }, [template, templateSemester])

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
