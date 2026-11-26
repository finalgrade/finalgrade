import type { Subject } from '../entites/subject/subject.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

export const cleanSubject = (s: Subject): Subject => ({
  ...s,
  displayName: cleanDisplayName(s.displayName),
})
