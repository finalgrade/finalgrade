export const extractHtmlBody = (html: string) => {
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)
  return m ? m[1] : html
}

export const gradeNumericToTextual = (gradeInput: string): string => {
  const gradeAsNumber = Number.parseFloat(gradeInput)

  if (Number.isNaN(gradeAsNumber)) {
    return gradeInput
  }

  const rounded = Math.round(gradeAsNumber)

  switch (rounded) {
    case 1:
      return 'sehr gut'
    case 2:
      return 'gut'
    case 3:
      return 'befriedigend'
    case 4:
      return 'ausreichend'
    case 5:
      return 'mangelhaft'
    case 6:
      return 'ungenügend'
    default:
      return gradeInput
  }
}
