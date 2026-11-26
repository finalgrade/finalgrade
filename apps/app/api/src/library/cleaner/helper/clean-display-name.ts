export const cleanDisplayName = (name: string | undefined): string => {
  if (!name) {
    return ''
  }

  const regexDashes = /[-\u2010-\u2015]/g

  return name.replaceAll(regexDashes, '-').replaceAll(/\s+/g, ' ').trim()
}
