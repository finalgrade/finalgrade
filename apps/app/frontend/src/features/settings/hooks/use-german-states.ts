import { GERMAN_STATE_DISPLAY_NAME_MAP } from '@repo/api/library/entites/settings/german-states.js'
import { useMemo } from 'react'

const options = Object.entries(GERMAN_STATE_DISPLAY_NAME_MAP)
  .map(([state, displayName]) => ({
    label: displayName,
    value: state,
  }))
  .sort((a, b) => a.label.localeCompare(b.label))

export const useGermanStateOptions = (): Array<{
  value: string
  label: string
}> => {
  return useMemo(() => options, [])
}
