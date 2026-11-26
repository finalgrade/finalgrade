import { shallow } from 'zustand/shallow'

export const shallowArray = <T>(a: T[], b: T[]) => {
  return (
    a.length === b.length &&
    Array.from({
      length: a.length,
    }).every((_, i) => shallow(a[i], b[i]))
  )
}
