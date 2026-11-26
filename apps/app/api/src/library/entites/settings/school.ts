import type { GermanState } from './german-states.js'

export interface School {
  displayName: string
  leader: string
  address: {
    street: string
    postalCode: string
    city: string
    state: GermanState
    country: string
  }
}
