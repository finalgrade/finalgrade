import type { OptionValueOverrideMap } from '@repo/api/library/entites/templates/options/option-override.js'
import type { TemplateStylePresetName } from '@repo/api/library/entites/templates/style-presets/style-preset.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { createStoreContext } from '@repo/ui/lib/create-store-context.js'
import { produce } from 'immer'
import { createStore } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type OptionType = 'layout' | 'semester'

interface StudioStoreState {
  isLeftAsideCollapsed: boolean
  isRightAsideCollapsed: boolean
  selectedTemplateName: Template['name'] | null
  selectedTemplateStylePresetName: TemplateStylePresetName | null
  selectedSemesterIndex: number
  options: Record<Template['name'], Record<OptionType, OptionValueOverrideMap>>
}

interface StudioStoreActions {
  set: (fn: (s: StudioStore) => StudioStore | Partial<StudioStore>) => void
}

export type StudioStore = StudioStoreState & StudioStoreActions

export const createStudioStore = () =>
  createStore<StudioStore>()(
    persist(
      (set, get) => ({
        isLeftAsideCollapsed: false,
        isRightAsideCollapsed: false,
        options: {},
        selectedSemesterIndex: 0,
        selectedTemplateName: null,
        selectedTemplateStylePresetName: null,
        set: (fn) => set(produce(fn)),
      }),
      {
        name: 'finalgrade-studio-store',
        storage: createJSONStorage(() => sessionStorage),
      }
    )
  )

export const [ComboBoxStoreProvider, useStudioStore, useRawStudioStore] =
  createStoreContext('studio-store', createStudioStore)
