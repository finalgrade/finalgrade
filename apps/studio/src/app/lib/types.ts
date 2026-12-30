import type { ImageOptionValue } from '@repo/api/library/contracts/document-data/v1/types.js'
import type { TemplateReleaseV1Input } from '@repo/api/library/contracts/templates-manifest/v1/manifest.js'
import type { OptionDefinitionV1Input } from '@repo/api/library/contracts/templates-manifest/v1/options.js'
import type { DocumentType } from '@repo/api/library/entites/templates/document-type.js'
import type { OptionDefinitionUnion } from '@repo/api/library/entites/templates/options/definitions/index.js'
import type { SubjectSelectOptionTypeValue } from '@repo/api/library/entites/templates/options/definitions/subject.js'
import type { Validation } from '@repo/document-validation'

type AnyDocumentData = Record<string, unknown>

type VInput = NonNullable<OptionDefinitionV1Input['visibility']>

interface VisibilityInput<D extends AnyDocumentData> {
  educationTracks?: VInput['educationTracks']
  gradeLevels?: VInput['gradeLevels']
  semesterIndex?: VInput['semesterIndex']
  rules?: Validation<D>[]
}

type OptionBase<D extends AnyDocumentData> = {
  label: string
  description: string
  visibility?: VisibilityInput<D>
}

export type StyleOptionInput<D extends AnyDocumentData> =
  OptionDefinitionUnion & OptionBase<D>

export type SemesterOptionInput<D extends AnyDocumentData> =
  OptionDefinitionUnion &
    OptionBase<D> & {
      persistence?: OptionDefinitionV1Input['persistence']
    }

export type StylePresetInput<T extends Record<string, unknown>> = Omit<
  TemplateReleaseV1Input['stylePresets'][number],
  'name' | 'styleOptions'
> & {
  styleOptions: Partial<T>
}

export interface StudioTemplateBaseInput {
  name: string
  description: string
  displayName: string
  documentType: DocumentType
  component?: TemplateReleaseV1Input['component']
  germanState: TemplateReleaseV1Input['state']
  validFromSemester: {
    schoolYearId: number
    semesterIndex: number
  }
  style?: string
  orientation?: TemplateReleaseV1Input['orientation']
  overflow?: TemplateReleaseV1Input['overflow']
}

export type ValidatorBaseInput = {
  title: string
  description: string
  level?: 'error' | 'warning'
}

export type SubjectOptionValue = SubjectSelectOptionTypeValue

export type GetOptionType<T extends OptionDefinitionUnion> = T extends {
  type: 'boolean'
}
  ? boolean
  : T extends { type: 'text' }
    ? string
    : T extends { type: 'number' }
      ? number
      : T extends { type: 'single-select' }
        ? T['options'][number]['value']
        : T extends { type: 'multi-select' }
          ? T['options'][number]['value'][]
          : T extends { type: 'font' }
            ? string
            : T extends { type: 'image' }
              ? ImageOptionValue
              : T extends { type: 'subjects' }
                ? SubjectOptionValue
                : T extends { type: 'date' }
                  ? string | null
                  : never

export type OptionDefinitionInputTypeToOption<
  T extends Record<string, OptionDefinitionUnion>,
> = {
  [K in keyof T]: GetOptionType<T[K]>
}

// Keys that belong to the specific union member matching S's `type` discriminant, e.g. `defaultValue` for `boolean`.
type OptionOwnKeys<S extends OptionDefinitionUnion> = keyof Extract<
  OptionDefinitionUnion,
  { type: S['type'] }
>

// Rejects properties on S that are neither part of its own option-type shape nor of OptionBase, by requiring them to be `never`.
export type StrictStyleOption<
  S extends StyleOptionInput<D>,
  D extends Record<string, unknown>,
> = S & Record<Exclude<keyof S, OptionOwnKeys<S> | keyof OptionBase<D>>, never>

export type StrictSemesterOption<S extends SemesterOptionInput<any>> = S &
  Record<
    Exclude<keyof S, OptionOwnKeys<S> | keyof OptionBase<any> | 'persistence'>,
    never
  >
