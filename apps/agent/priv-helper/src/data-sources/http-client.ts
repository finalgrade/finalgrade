import type { HttpClient } from '#priv-helper/library/context/http.js'
import type { SystemContext } from '#priv-helper/library/context/system.js'

export const createHttpClient = (systemContext: SystemContext): HttpClient => {
  return {
    post: async (url: string, body: unknown) => {
      const response = await fetch(url, {
        body: JSON.stringify(body),
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error(
          `HTTP POST request failed with status ${response.status}`
        )
      }
    },
  }
}
