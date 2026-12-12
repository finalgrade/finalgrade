import type { OptionId } from '@repo/api/library/entites/templates/options/option-id.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { first, last } from 'remeda'
import { templates } from '../templates.js'
import { type OptionType, useRawStudioStore } from './store.js'

export const useSelectTemplateName = () => {
  const set = useRawStudioStore().getState().set

  return (templateName: Template['name']) =>
    set((draft) => {
      const currentRelease = last(
        templates[templateName]?.config.releases || []
      )

      if (draft.selectedTemplateName !== templateName) {
        draft.selectedTemplateName = templateName
        draft.selectedTemplateStylePresetName =
          first(currentRelease?.stylePresets || [])?.name || null
      }

      return draft
    })
}

export const useSetStudioState = () => {
  const set = useRawStudioStore().getState().set

  return set
}

export const useSelectSemester = () => {
  const set = useRawStudioStore().getState().set

  return (semesterIndex: number) =>
    set((draft) => {
      draft.selectedSemesterIndex = semesterIndex
      return draft
    })
}

export const useSetTemplateOption = () => {
  const set = useRawStudioStore().getState().set

  return (optionType: OptionType, optionId: OptionId, value: unknown) =>
    set((draft) => {
      if (!draft.selectedTemplateName) {
        return draft
      }

      const templateOptions = draft.options[draft.selectedTemplateName] || {}
      templateOptions[optionType] = templateOptions[optionType] || {}
      templateOptions[optionType][optionId] = { value }
      draft.options[draft.selectedTemplateName] = templateOptions
      return draft
    })
}
