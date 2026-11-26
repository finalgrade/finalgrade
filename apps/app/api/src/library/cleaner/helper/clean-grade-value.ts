export const cleanGradeValue = (gradeInput: string | null): string | null => {
  if (gradeInput === null) {
    return null
  }

  const grade = gradeInput.trim()

  if (grade === '') {
    return null
  }

  const n = Number.parseFloat(grade)

  if (Number.isFinite(n)) {
    // we dont use n.toString() because it will convert 1.0 to 1 and we want to keep the decimal point
    return grade.replace(',', '.').toString()
  }

  // keep every other text like "befreit" or "nicht bestanden"
  return grade
}
