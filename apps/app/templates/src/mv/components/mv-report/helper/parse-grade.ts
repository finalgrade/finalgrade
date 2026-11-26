export const parseGrade = (grade: string): number | null => {
  const trimmedGrade = grade.trim()

  if (trimmedGrade === '') {
    return null
  }

  const parsed = Number.parseFloat(trimmedGrade.replace(',', '.'))

  if (Number.isNaN(parsed)) {
    return null
  }

  return parsed
}

export const isMittlereReifeQualified = (grade: string): boolean => {
  const parsedGrade = parseGrade(grade)

  if (parsedGrade === null) {
    return false
  }

  // Verwaltungsvorschrift 1.11.8
  return parsedGrade <= 1.4
}
