export const uniqueObjectsByKey = <T extends {}>(
  array: T[],
  key?: (data: T) => any
): T[] => {
  const seen = new Set()

  const defaultKey = (d) => {
    if ('id' in d) {
      return (d as any).id
    }

    throw new Error(
      'No id field found in object, please provide a key function'
    )
  }

  const keyFn = key || defaultKey

  return array.filter((item) => {
    const keyValue = keyFn(item)
    if (seen.has(keyValue)) {
      return false
    }
    seen.add(keyValue)
    return true
  })
}
