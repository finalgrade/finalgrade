import { cleanDisplayName } from '#api/library/cleaner/helper/clean-display-name.js'

const MAX_NAME_LENGTH = 14

export const shortenHumanFirstName = (
  firstName: string,
  maxLength: number = MAX_NAME_LENGTH
): string => {
  const parts = firstName.trim().split(' ')

  const firstPart = parts[0]

  if (!firstPart) {
    return ''
  }

  const cleanFirstName = cleanDisplayName(firstPart)

  const nameIsLongAndCanBeShortened =
    cleanFirstName.length > maxLength && cleanFirstName.includes('-')

  if (!nameIsLongAndCanBeShortened) {
    return cleanFirstName
  }

  const dashParts = cleanFirstName.split('-').map((part) => part.trim())

  return dashParts[0]
}

export const shortenHumanLastName = (
  lastName: string,
  maxLength: number = MAX_NAME_LENGTH
): string => {
  const cleanLastName = cleanDisplayName(lastName)
  const delimiter = cleanLastName.includes('-') ? '-' : ' '
  const nameIsLongAndCanBeShortened =
    cleanLastName.length > maxLength && cleanLastName.includes(delimiter)

  if (!nameIsLongAndCanBeShortened) {
    return cleanLastName
  }

  const parts = cleanLastName.split(delimiter).map((part) => part.trim())

  const [firstPart, ...restParts] = parts

  if (!firstPart) {
    return ''
  }

  const shortenedParts = restParts.map((part) => `${part[0]}.`)

  return [firstPart, ...shortenedParts].join(delimiter)
}

export const shortenHumanName = ({
  firstName,
  lastName,
  title = '',
  maxLength = MAX_NAME_LENGTH,
}: {
  firstName: string
  lastName: string
  title?: string
  maxLength?: number
}): {
  firstName: string
  lastName: string
  title: string
  fullName: string
} => {
  const fullName = `${firstName} ${lastName}`
  const fullNameWithTitle = title ? `${title} ${fullName}` : fullName

  if (fullNameWithTitle.length <= maxLength) {
    return {
      firstName,
      fullName: fullNameWithTitle,
      lastName,
      title,
    }
  }

  const shortenedFirstName = shortenHumanFirstName(firstName, maxLength)

  const fullNameWithShortenedFirstName = title
    ? `${title} ${shortenedFirstName} ${lastName}`
    : `${shortenedFirstName} ${lastName}`

  if (fullNameWithShortenedFirstName.length <= maxLength) {
    return {
      firstName: shortenedFirstName,
      fullName: fullNameWithShortenedFirstName,
      lastName,
      title,
    }
  }

  const shortenedLastName = shortenHumanLastName(lastName, maxLength)

  const fullNameWithShortenedFirstAndLastName = title
    ? `${title} ${shortenedFirstName} ${shortenedLastName}`
    : `${shortenedFirstName} ${shortenedLastName}`

  return {
    firstName: shortenedFirstName,
    fullName: fullNameWithShortenedFirstAndLastName,
    lastName: shortenedLastName,
    title,
  }
}
