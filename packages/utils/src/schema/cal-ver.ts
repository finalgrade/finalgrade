import z from 'zod'
import type { Brand } from '../types/brand.js'

const parseCalVer = (
  ver: string
): { year: number; month: number; micro: number } => {
  const [year, month, micro] = ver.split('.').map(Number)
  return { micro, month, year }
}

export type CalVer = Brand<string, 'CalVer'>

// SemVer compatible
// YYYY.MM.MICRO
export const CalVerSchema = z
  .string()
  .regex(/^\d{4}\.(?:[1-9]|1[0-2])\.(?:0|[1-9]\d*)$/)
  .refine(
    (ver) => {
      const { year, month, micro } = parseCalVer(ver)

      const d = new Date(Date.UTC(year, month - 1))

      return (
        d.getUTCFullYear() === year &&
        d.getUTCMonth() === month - 1 &&
        micro >= 0
      )
    },
    {
      message: 'Invalid CalVer format',
    }
  )
  .transform((ver) => ver as CalVer)

export const createCalVer = (date: Date = new Date(), micro = 0): CalVer => {
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + 1
  return `${year}.${month}.${micro}` as CalVer
}

export const createNextCalVer = (current: CalVer): CalVer => {
  const {
    year: currentYear,
    month: currentMonth,
    micro: currentMicro,
  } = parseCalVer(current)

  const date = new Date()
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + 1

  if (year > currentYear || (year === currentYear && month > currentMonth)) {
    return createCalVer(date, 0)
  }

  return createCalVer(date, currentMicro + 1)
}

export const isNewerCalVer = (ver1: CalVer, ver2: CalVer): boolean => {
  const { year: year1, month: month1, micro: micro1 } = parseCalVer(ver1)

  const { year: year2, month: month2, micro: micro2 } = parseCalVer(ver2)

  if (year1 !== year2) {
    return year1 > year2
  }

  if (month1 !== month2) {
    return month1 > month2
  }

  return micro1 > micro2
}

export const sortCalVers = (vers: CalVer[]): CalVer[] => {
  return vers.sort((a, b) => {
    if (isNewerCalVer(a, b)) {
      return 1
    }
    if (isNewerCalVer(b, a)) {
      return -1
    }
    return 0
  })
}
