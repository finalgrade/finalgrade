import type { TemplateReleaseV1Input } from '@repo/api/library/contracts/templates-manifest/v1/manifest.js'
import type { OptionDefinitionV1Input } from '@repo/api/library/contracts/templates-manifest/v1/options.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { OptionId } from '@repo/api/library/entites/templates/options/option-id.js'
import type { TemplateName } from '@repo/api/library/entites/templates/template.js'
import type { Validation } from '@repo/document-validation'
import type { JSX } from 'react'
import type { TemplateReleaseManifest } from '../../server/dev-server/template-plugin/release-manifest.js'
import type { DocumentData, DocumentDataGenerics } from '../../types.js'
import { TEMPLATE_STYLE_FILE_NAME } from './const.js'
import type {
  OptionDefinitionInputTypeToOption,
  SemesterOptionInput,
  StrictSemesterOption,
  StrictStyleOption,
  StudioTemplateBaseInput,
  StyleOptionInput,
  StylePresetInput,
  ValidatorBaseInput,
} from './types.js'

export interface TemplateBuilderGeneric {
  base: StudioTemplateBaseInput
  styleOptions: Record<string, StyleOptionInput<any>>
  semesterOptions: Record<string, SemesterOptionInput<any>>
}

let currentDocumentData: unknown = null

// for generic components
export const useDocumentData = (): DocumentData<DocumentDataGenerics> => {
  if (currentDocumentData === null) {
    throw new Error(
      'useDocumentData() must be called during template page render.'
    )
  }
  return currentDocumentData as DocumentData<DocumentDataGenerics>
}

class TemplateBuilder<T extends TemplateBuilderGeneric> {
  private config: T['base']

  private styleOptions: OptionDefinitionV1Input[] = []

  private semesterOptions: OptionDefinitionV1Input[] = []

  private validators: TemplateReleaseV1Input['validations'] = []

  private stylePresets: TemplateReleaseV1Input['stylePresets'] = []

  public constructor(config: T['base']) {
    this.config = config
  }

  public addValidator(
    validator: Validation<
      DocumentData<{
        semesterOptions: OptionDefinitionInputTypeToOption<T['semesterOptions']>
        styleOptions: OptionDefinitionInputTypeToOption<T['styleOptions']>
      }>,
      ValidatorBaseInput
    >
  ): this {
    this.validators.push(validator)

    return this
  }

  public addSemesterOption<
    N extends string,
    const S extends SemesterOptionInput<
      DocumentData<{
        semesterOptions: OptionDefinitionInputTypeToOption<T['semesterOptions']>
        styleOptions: OptionDefinitionInputTypeToOption<T['styleOptions']>
      }>
    >,
  >(
    name: N,
    option: S & (S extends StrictSemesterOption<S> ? unknown : never)
  ): TemplateBuilder<{
    base: T['base']
    styleOptions: T['styleOptions']
    semesterOptions: T['semesterOptions'] & Record<N, S>
  }> {
    const fullOption = {
      ...option,
      id: name as unknown as OptionId,
    } as OptionDefinitionV1Input

    this.semesterOptions.push(fullOption)

    // maybe fixed in ts7
    return this as unknown as TemplateBuilder<{
      base: T['base']
      styleOptions: T['styleOptions']
      semesterOptions: T['semesterOptions'] & Record<N, S>
    }>
  }

  public addStyleOption<
    N extends string,
    const S extends StyleOptionInput<
      DocumentData<{
        semesterOptions: OptionDefinitionInputTypeToOption<T['semesterOptions']>
        styleOptions: OptionDefinitionInputTypeToOption<T['styleOptions']>
      }>
    >,
  >(
    name: N,
    option: StrictStyleOption<S, any>
  ): TemplateBuilder<{
    base: T['base']
    styleOptions: T['styleOptions'] & Record<N, S>
    semesterOptions: T['semesterOptions']
  }> {
    const fullOption = {
      ...option,
      id: name as unknown as OptionId,
    } as OptionDefinitionV1Input

    this.styleOptions.push(fullOption)

    // maybe fixed in ts7
    return this as unknown as TemplateBuilder<{
      base: T['base']
      styleOptions: T['styleOptions'] & Record<N, S>
      semesterOptions: T['semesterOptions']
    }>
  }

  public addStylePreset(
    name: string,
    preset: StylePresetInput<
      OptionDefinitionInputTypeToOption<T['styleOptions']>
    >
  ): TemplateBuilder<T> {
    const fullPreset = {
      ...preset,
      name: name as unknown as string,
      styleOptions: preset.styleOptions as unknown as Record<string, unknown>,
    } as TemplateReleaseV1Input['stylePresets'][number]

    this.stylePresets.push(fullPreset)

    return this
  }

  private getTemplateReleaseManifest(): TemplateReleaseManifest {
    const templateName = this.config.name as TemplateName

    const stylePresets = this.stylePresets?.map((preset) => ({
      ...preset,
      name: preset.name as string,
    })) as TemplateReleaseV1Input['stylePresets']

    return {
      description: this.config.description,
      displayName: this.config.displayName,
      documentType: this.config.documentType,
      name: templateName,
      release: {
        component: this.config.component ?? 'document.tsx',
        dir: '', // this will be filled in by the template system
        documentDataVersion: 'v1',
        name: templateName,
        orientation: this.config.orientation ?? 'portrait',
        overflow: this.config.overflow ?? 'hidden',
        semesterOptions: this.semesterOptions,
        state: this.config.germanState,
        style: this.config.style ?? TEMPLATE_STYLE_FILE_NAME,
        styleOptions: this.styleOptions,
        stylePresets: stylePresets ?? [],
        validations: this.validators,
        validFrom: {
          schoolYearId: this.config.validFromSemester
            .schoolYearId as SchoolYearId,
          semesterIndex: this.config.validFromSemester.semesterIndex,
        },
      },
    } satisfies TemplateReleaseManifest
  }

  public toString(): string {
    return JSON.stringify(this.getTemplateReleaseManifest(), null, 2)
  }

  public createDocument(
    fn: (
      props: DocumentData<{
        semesterOptions: OptionDefinitionInputTypeToOption<T['semesterOptions']>
        styleOptions: OptionDefinitionInputTypeToOption<T['styleOptions']>
      }>
    ) => JSX.Element
  ): JSX.ElementType {
    return ((props: Parameters<typeof fn>[0]) => {
      currentDocumentData = props
      return fn(props)
    }) as JSX.ElementType
  }

  public useDocumentData = (): DocumentData<{
    semesterOptions: OptionDefinitionInputTypeToOption<T['semesterOptions']>
    styleOptions: OptionDefinitionInputTypeToOption<T['styleOptions']>
  }> => {
    return useDocumentData() as DocumentData<{
      semesterOptions: OptionDefinitionInputTypeToOption<T['semesterOptions']>
      styleOptions: OptionDefinitionInputTypeToOption<T['styleOptions']>
    }>
  }
}

export const createTemplate = <T extends StudioTemplateBaseInput>(
  config: T
): Omit<
  TemplateBuilder<{
    base: T
    // No index signature here, otherwise it pollutes every future intersection with `any` and breaks option-type inference.
    styleOptions: Record<never, never>
    semesterOptions: Record<never, never>
  }>,
  'toString'
> => {
  return new TemplateBuilder(config)
}
