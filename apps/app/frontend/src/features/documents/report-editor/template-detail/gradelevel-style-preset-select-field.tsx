import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { TemplateSemester } from '@repo/api/library/entites/template-semester/template-semester.js'
import type { TemplateStylePresetIdentifier } from '@repo/api/library/entites/templates/style-presets/custom-style-preset.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { Field } from '@repo/ui/components/forms/field/index.js'
import type { FC } from 'react'
import React, { Fragment } from 'react'
import { useGradeLevelRange } from '@/components/forms/fields/gradelevels.js'
import { TemplateStylePresetSelect } from '@/components/forms/inputs/template-preset-select.jsx'

export const GradeLevelStylePresetSelectorField: FC<{
  templateName: TemplateSemester['templateName']
  value: TemplateSemester['config']['defaultPresetsByGradeLevel']
  onChange: (
    value: TemplateSemester['config']['defaultPresetsByGradeLevel']
  ) => void
  semesterId: Semester['id'] | null
}> = ({ templateName, value, onChange, semesterId }) => {
  const { gradeLevels } = useGradeLevelRange()

  return (
    <FieldSet.Root orientation="vertical">
      <FieldSet.Header>
        <FieldSet.Title>Standard Preset nach Jahrgangsstufe</FieldSet.Title>
        <FieldSet.Description>
          Standard Preset nach Jahrgangsstufe
        </FieldSet.Description>
      </FieldSet.Header>
      <FieldSet.Content>
        {gradeLevels.map((gradeLevel) => {
          return (
            <Fragment key={gradeLevel}>
              <Field.Root orientation="horizontal">
                <Field.Content>
                  <Field.Label>Jahrgangsstufe {gradeLevel}</Field.Label>
                </Field.Content>
                <Field.Input>
                  <TemplateStylePresetSelect
                    templateName={templateName}
                    value={
                      value[gradeLevel] ?? ('' as TemplateStylePresetIdentifier)
                    }
                    onChange={(presetId) => {
                      onChange({
                        ...value,
                        [gradeLevel]: presetId,
                      })
                    }}
                    required={false}
                    semesterId={semesterId}
                  />
                </Field.Input>
              </Field.Root>
            </Fragment>
          )
        })}
      </FieldSet.Content>
    </FieldSet.Root>
  )
}
