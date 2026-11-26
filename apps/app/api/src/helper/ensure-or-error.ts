export const ensureOrError = <T>(
  data: T | null | undefined,
  msg?: string
): T => {
  if (!data) {
    throw new Error(
      msg || 'Implementation-Error: This data has to exist at this moment.'
    )
  }

  return data
}
