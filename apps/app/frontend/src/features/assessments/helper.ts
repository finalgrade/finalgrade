import { round } from 'remeda'

interface Average {
  asNumber: number
  asString: string
}

export const calculateAverage = (grades: (string | null)[]): Average | null => {
  const propperGrades = grades.flatMap((g) => {
    if (g === null) {
      return []
    }

    const parsed = Number.parseFloat(g)
    return Number.isNaN(parsed) ? [] : [parsed]
  })

  if (propperGrades.length === 0) {
    return null
  }

  const sum = propperGrades.reduce((acc, grade) => acc + grade, 0)
  const asNumber = round(sum / propperGrades.length, 2)

  const asString = asNumber.toFixed(2)

  return { asNumber, asString }
}
