const stringify = (value: any, space?: string | number): string => {
  return JSON.stringify(
    value,
    (key, val) => {
      if (val instanceof Map) {
        return {
          __type: 'Map',
          __value: Array.from(val.entries()),
        }
      }
      if (val instanceof Set) {
        return {
          __type: 'Set',
          __value: Array.from(val.entries()),
        }
      }
      return val
    },
    space
  )
}

const parse = <T = any>(text: string): T => {
  return JSON.parse(text, (key, val) => {
    if (val && typeof val === 'object' && val.__type === 'Map') {
      return new Map(val.__value)
    }
    if (val && typeof val === 'object' && val.__type === 'Set') {
      return new Set(val.__value)
    }
    return val
  })
}

export const JSONwithMapSet = {
  parse,
  stringify,
}
