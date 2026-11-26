import { expect, test } from 'vitest'
import { type CalVer, sortCalVers } from '../browser.js'

const unsortedCalVers = [
  '2026.10.1',
  '2026.10.3',
  '2026.10.0',
  '2026.0.0',
  '2026.5.100',
] as CalVer[]

test('sortCalVers should sort CalVer versions in descending order', () => {
  const sortedCalVers = sortCalVers(unsortedCalVers)

  expect(sortedCalVers).toEqual([
    '2026.0.0',
    '2026.5.100',
    '2026.10.0',
    '2026.10.1',
    '2026.10.3',
  ])
})
