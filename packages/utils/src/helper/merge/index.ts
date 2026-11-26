import { merge as lodashMerge } from 'lodash-es'

export const mergeDefaults: typeof lodashMerge = (...args) =>
  lodashMerge({}, ...args)
