import { clamp } from 'remeda'

export const mapToRange = (
  value: number,
  fromLow: number,
  fromHigh: number,
  toLow: number,
  toHigh: number
) => {
  return (
    toLow +
    ((clamp(value, {
      max: fromHigh,
      min: fromLow,
    }) -
      fromLow) /
      (fromHigh - fromLow)) *
      (toHigh - toLow)
  )
}
