import { zustandHmrFix } from '@/lib/zustand-hmr-fix.jsx'
import { createHashRouterStore } from './hash-router/store.js'

const hashPages = [
  'school',
  'calculation-settings',
  'profile',
  'semesters',
  'snapshots',
  'text-templates',
  'item-recovery',
] as const

export type SettingHashPages = (typeof hashPages)[number]

export const useSettingsHashRouter = createHashRouterStore({
  defaultPage: 'school',
  prefix: 'settings',
  validate: (page): SettingHashPages => {
    if (hashPages.includes(page as SettingHashPages)) {
      return page as SettingHashPages
    }
    return 'general' as SettingHashPages
  },
})

zustandHmrFix('settings-hash-router', useSettingsHashRouter)
