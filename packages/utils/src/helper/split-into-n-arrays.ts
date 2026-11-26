export const splitIntoN = <T>(arr: readonly T[], n: number): T[][] => {
  const result: T[][] = []
  const size = Math.ceil(arr.length / n)

  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size))
  }

  return result
}
