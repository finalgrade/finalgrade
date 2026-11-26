export const gradeToWord = (grade: string): string => {
  switch (grade) {
    case '1':
      return 'sehr gut'
    case '2':
      return 'gut'
    case '3':
      return 'befriedigend'
    case '4':
      return 'ausreichend'
    case '5':
      return 'mangelhaft'
    case '6':
      return 'ungenügend'
    default:
      return grade
  }
}
