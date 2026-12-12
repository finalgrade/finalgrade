import type { TemplateV1Input } from '@repo/api/library/contracts/templates-manifest/v1/manifest.js'
import type { DocumentData } from '@repo/api/library/entites/document-data/document-data.js'
import { toDocumentDataVersion } from '@repo/api/library/entites/document-data/output/to-document-data-version.js'
import type { OptionValueOverrideMap } from '@repo/api/library/entites/templates/options/option-override.js'
import { getByKey } from '@repo/utils'
import { produce } from 'immer'
import { useMemo } from 'react'
import { last } from 'remeda'
import { useShallow } from 'zustand/shallow'
import { EXAMPLE_DATA } from '../../../example-data/index.js'
import { templatesManifest } from '../templates.js'
import { useStudioStore } from './store.js'

export const useTemplate = (): TemplateV1Input | null => {
  const selectedTemplateName = useStudioStore((s) => s.selectedTemplateName)

  return (
    getByKey(templatesManifest.templates, selectedTemplateName || '') || null
  )
}

export const useDocumentData = () => {
  const selectedSemesterIndex = useStudioStore((s) => {
    return s.selectedSemesterIndex
  })
  const selectedTemplatePresetName = useStudioStore((s) => {
    return s.selectedTemplateStylePresetName
  })

  const template = useTemplate()

  const currentRelease = last(template?.releases || [])

  const styleOptions = useStudioStore(
    useShallow((s) => {
      if (!s.selectedTemplateName) {
        return {}
      }
      const templateOptions = getByKey(s.options, s.selectedTemplateName)
      return templateOptions?.layout || {}
    })
  )

  const semesterOptions = useStudioStore(
    useShallow((s) => {
      if (!s.selectedTemplateName) {
        return {}
      }
      const templateOptions = getByKey(s.options, s.selectedTemplateName)
      return templateOptions?.semester || {}
    })
  )

  const styleOptionsWithDefaults = useMemo(() => {
    if (!template || !currentRelease) {
      return {}
    }

    const styleOptionDefinitions = currentRelease?.styleOptions

    const result: OptionValueOverrideMap = {}

    styleOptionDefinitions?.forEach((option) => {
      const override = getByKey(styleOptions, option.id)

      if (override) {
        const defaultValue =
          'defaultValue' in option ? option.defaultValue : undefined

        result[option.id] = { value: override.value || defaultValue }
      }
    })

    return result
  }, [template, currentRelease, styleOptions])

  const semesterOptionsWithDefaults = useMemo(() => {
    if (!template || !currentRelease) {
      return {}
    }

    const semesterOptionDefinitions = currentRelease.semesterOptions

    const result: OptionValueOverrideMap = {}

    semesterOptionDefinitions.forEach((option) => {
      const override = getByKey(semesterOptions, option.id)

      if (override) {
        const defaultValue =
          'defaultValue' in option ? option.defaultValue : undefined

        result[option.id] = { value: override.value || defaultValue }
      }
    })

    return result
  }, [template, currentRelease, semesterOptions])

  // todo: use the store to select different example data
  return useMemo(() => {
    const exampleData: DocumentData = {
      ...EXAMPLE_DATA,
      activeSemesterId:
        EXAMPLE_DATA.semesters[selectedSemesterIndex]?.semester.id ||
        EXAMPLE_DATA.semesters[0].semester.id,
    }

    const documentDataWithOptions: DocumentData = produce(
      exampleData,
      (draft) => {
        draft.template.styleOptionDefinitions =
          currentRelease?.styleOptions || []
        draft.template.semesterOptionDefinitions =
          currentRelease?.semesterOptions || []
        draft.template.overrides.styleOptions = styleOptionsWithDefaults
        draft.template.overrides.semesterOptions = semesterOptionsWithDefaults

        // draft.semesters.forEach((semester) => {
        //   if (semester.semester.id === exampleData.activeSemesterId) {
        //     semester.semesterOptions = semesterOptionsWithDefaults
        //   }
        // })

        return draft
      }
    )

    return toDocumentDataVersion(documentDataWithOptions, {
      origin: `${window.location.hostname}:${window.location.port}`,
      subjects: [],
      uploads: [],
      version: 'v1',
    })
  }, [
    selectedSemesterIndex,
    styleOptionsWithDefaults,
    semesterOptionsWithDefaults,
    currentRelease?.styleOptions,
    currentRelease?.semesterOptions,
  ])
}
