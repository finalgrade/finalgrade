export type JSONResult<T> = {
  result: T
  error: boolean
}

export const parseJson = <T>(data: string, fallback: T): JSONResult<T> => {
  try {
    return {
      error: false,
      result: JSON.parse(data),
    }
  } catch (err) {
    return { error: true, result: fallback }
  }
}

export const stringifyJson = (
  data: unknown,
  fallback: string
): JSONResult<string> => {
  try {
    return {
      error: false,
      result: JSON.stringify(data),
    }
  } catch (err) {
    return { error: true, result: fallback }
  }
}
