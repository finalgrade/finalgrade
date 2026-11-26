import type { Snapshot } from '../entites/snapshot/snapshot.js'

export const cleanSnapshot = (s: Snapshot): Snapshot => {
  return {
    ...s,
    description: s.description.trim(),
  }
}
