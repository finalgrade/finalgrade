import type { OptionId } from '@repo/api/library/entites/templates/options/option-id.js'
import type { TemplateName } from '@repo/api/library/entites/templates/template.js'
import type { TemplateV1Input } from '@repo/api/library/entites/templates-input/manifest-input/v1/manifest.js'
import type { OptionDefinitionV1Input } from '@repo/api/library/entites/templates-input/manifest-input/v1/options.js'
import type { Validation } from '@repo/document-validation'
import type { JSX } from 'react'
import type { DocumentData, DocumentDataGenerics } from '../../types.js'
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

  private validators: TemplateV1Input['validations'] = []

  private stylePresets: TemplateV1Input['stylePresets'] = []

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
    option: StrictSemesterOption<S>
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
    } as TemplateV1Input['stylePresets'][number]

    this.stylePresets.push(fullPreset)

    return this
  }

  private getTemplateManifest(): Omit<TemplateV1Input, 'dir'> {
    const templateName = this.config.name as TemplateName

    const stylePresets = this.stylePresets?.map((preset) => ({
      ...preset,
      name: preset.name as string,
    })) as TemplateV1Input['stylePresets']

    return {
      description: this.config.description,
      displayName: this.config.displayName,
      documentType: this.config.documentType,
      name: templateName,
      orientation: this.config.orientation ?? 'portrait',
      overflow: this.config.overflow ?? 'hidden',
      pages: this.config.pages,
      semesterOptions: this.semesterOptions,
      size: this.config.size ?? 'A4',
      state: this.config.germanState,
      styleOptions: this.styleOptions,
      stylePresets: stylePresets ?? [],
      validations: this.validators,
    }
  }

  public toString(): string {
    return JSON.stringify(this.getTemplateManifest(), null, 2)
  }

  public createPage(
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
  'getTemplateManifest' | 'toString'
> => {
  return new TemplateBuilder(config)
}
