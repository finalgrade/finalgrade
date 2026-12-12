import type { OptionId } from '#api/library/entites/templates/options/option-id.js'
import type {
  OptionValueOverride,
  OptionValueOverrideMap,
} from '#api/library/entites/templates/options/option-override.js'
import type {
  Template,
  TemplateRelease,
} from '#api/library/entites/templates/template.js'
import type { TextTemplate } from '#api/library/entites/text-template/text-template.js'

export type MinimalTemplateRelease = Pick<
  TemplateRelease,
  'styleOptionDefinitions' | 'semesterOptionDefinitions'
>

export type MinimalDocumentTemplate = Pick<Template, 'name' | 'config'> & {
  releases: MinimalTemplateRelease[]
}

export type MinimalTextTemplate = Pick<
  TextTemplate,
  'id' | 'variants' | 'delimiter'
>

export interface ResolvedLayerState<OptionLayer extends string> {
  layer: OptionLayer
  localValue?: OptionValueOverride
  effectiveValue: unknown
  effectiveSource: OptionLayer
  resolution: 'inherited' | 'overridden'
}

export type ResolvedOptionValueDetailsMap<OptionLayer extends string> = {
  layers: Record<
    OptionLayer,
    {
      state: Record<OptionId, ResolvedLayerState<OptionLayer>>
      effectiveMap: OptionValueOverrideMap
    }
  >
  final: OptionValueOverrideMap
}
