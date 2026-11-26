import { isDeepEqual } from 'remeda'
import {
  DEFAULT_SETTINGS,
  type Settings,
} from '#api/library/entites/settings/settings.js'

export const parseSettings = (input: Partial<Settings>) => {
  const parsedSettings: Partial<Settings> = {}

  Object.keys(input).forEach((key) => {
    if (key in DEFAULT_SETTINGS === false) {
      return
    }

    let inputValue = input[key as keyof Settings]

    if (typeof inputValue === 'string') {
      inputValue = inputValue.trim()
    }

    const defaultValue = DEFAULT_SETTINGS[key]

    if (isDeepEqual(inputValue, defaultValue)) {
      return
    }

    parsedSettings[key] = inputValue ?? defaultValue
  })

  return parsedSettings
}
