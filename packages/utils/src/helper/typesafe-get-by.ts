// TS doesn't return the correct type for array and object index signatures. It returns `T` instead
// of `T | undefined`. These helpers give us the correct type.
// https://github.com/Microsoft/TypeScript/issues/13778
export const getByIndex = <T>(
  arr: Array<T> | ReadonlyArray<T>,
  index: number
): T | undefined => {
  if (!arr) {
    return undefined
  }

  return arr[index]
}

export const getByKey = <T>(
  obj: undefined | Record<string, T>,
  key: string | number | undefined
): T | undefined => {
  if (!key || !obj) {
    return undefined
  }

  return obj[key]
}
