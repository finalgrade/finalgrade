export const createEnumType = (values: string[]): string => {
  return values.map((v) => `'${v}'`).join(' | ')
}
