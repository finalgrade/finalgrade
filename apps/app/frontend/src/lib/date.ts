export const formatDate = (date: Date) => {
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }
  return date.toLocaleDateString(undefined, options)
}

export const formatDateTime = (date: Date) => {
  const options: Intl.DateTimeFormatOptions = {
    dateStyle: 'long',
    timeStyle: 'short',
  }

  return date.toLocaleString(undefined, options)
}

export const formatTime = (date: Date) => {
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
  }
  return date.toLocaleTimeString(undefined, options)
}

export const getTimeDiff = (
  timestamp: number
): {
  unit: 'd' | 'h' | 'm' | 's'
  value: number
} => {
  const date = new Date(timestamp)
  const now = Date.now()

  const diff = now - date.getTime()

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days > 0) {
    return {
      unit: 'd',
      value: days,
    }
  }

  const hours = Math.floor(diff / (1000 * 60 * 60))

  if (hours > 0) {
    return {
      unit: 'h',
      value: hours,
    }
  }

  const minutes = Math.floor(diff / (1000 * 60))

  if (minutes > 0) {
    return {
      unit: 'm',
      value: minutes,
    }
  }

  const seconds = Math.floor(diff / 1000)

  return {
    unit: 's',
    value: seconds,
  }
}

export const getAge = (birthDate: Date | string): number => {
  const date = typeof birthDate === 'string' ? new Date(birthDate) : birthDate

  const today = new Date()
  let age = today.getFullYear() - date.getFullYear()
  const m = today.getMonth() - date.getMonth()

  if (m < 0 || (m === 0 && today.getDate() < date.getDate())) {
    age -= 1
  }

  return age
}
