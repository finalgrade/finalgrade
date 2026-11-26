export const getCookieByName = (name: string): string | null => {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)

  if (parts.length !== 2) {
    return null
  }

  return parts.pop()?.split(';').shift() || null
}

export const getXSRFToken = (): string => {
  return getCookieByName('XSRF-TOKEN') || 'no CSRF-Token found'
}

export const getUrl = (path = ''): string => {
  return `//${window.location.hostname}:${window.location.port}${path}`
}

export const getWebsocketUrl = (): string => {
  const csrfToken = getXSRFToken()
  const url = `ws:${getUrl()}`
  return `${url}?csrfToken=${csrfToken}`
}
