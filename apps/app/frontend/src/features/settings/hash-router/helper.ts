import { trim } from '@repo/utils'
import type { HashState, HashStateParams } from './store.js'

export const buildHash = <T extends string>(input: {
  prefix: string
  page: T
  detail?: string | number | null
}): string => {
  return [input.prefix, input.page, input.detail].filter(Boolean).join('/')
}

export const parseHash = <T extends string>(
  str: string,
  config: HashStateParams<T>
): HashState<T> => {
  const parts = trim(trim(str, '#'), '/')
    .split('/')
    .map((p) => p.trim())

  const prefix = parts[0] || ''

  if (prefix !== config.prefix) {
    return {
      detail: null,
      hash: '',
      page: null,
    }
  }

  const page = config.validate(parts[1]) || config.defaultPage

  const detail = parts[2] || null

  const hash = buildHash({
    detail,
    page,
    prefix: config.prefix,
  })

  return {
    detail,
    hash,
    page,
  }
}
