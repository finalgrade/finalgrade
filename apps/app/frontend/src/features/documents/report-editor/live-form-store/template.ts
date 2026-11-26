import type { Template } from '@repo/api/library/entites/templates/template.js'
import { create } from 'zustand'
import type { TemplateReportFormFields } from '../template-detail/form.js'

export interface TemplateLiveFormState {
  templateName: Template['name'] | null
  values: TemplateReportFormFields | null
  setLiveValues: (input: {
    templateName: Template['name']
    values: TemplateReportFormFields
  }) => void
  clearLiveValues: () => void
}

export const useTemplateLiveFormStore = create<TemplateLiveFormState>(
  (set) => ({
    clearLiveValues: () => set({ templateName: null, values: null }),
    setLiveValues: ({ templateName, values }) => set({ templateName, values }),
    templateName: null,
    values: null,
  })
)
