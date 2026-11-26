import { tw } from '../../../lib/tw.js'

export const INPUT_BORDER_CLASSNAME = tw(
  'rounded-sm border border-gray-300 text-sm transition-colors',
  'hover:border-gray-400 disabled:hover:border-gray-300',
  'focus-within:border-brand-500 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/40 focus:outline-none',
  'ring-brand-100 focus-within:ring-2'
)

export const INPUT_BORDER_ERROR_CLASSNAME = tw(
  'border-red-400 hover:border-red-300 focus:border-red-500 focus:ring-red-400/40'
)

export const INPUT_VALUE_COLOR_CLASSNAME = tw(
  'text-gray-900 placeholder:text-gray-400'
)
