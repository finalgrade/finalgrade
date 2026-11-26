import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { APP_ROOT_DIR } from '@repo/repo-utils/paths.js'
import { describe, expect, it } from 'vitest'
import { APP_CONTRACT } from './app-contract.js'

describe('APP_CONTRACT', () => {
  it('matches the contract the app declares in its package.json', () => {
    const appPackageJson = JSON.parse(
      readFileSync(join(APP_ROOT_DIR, 'package.json'), 'utf-8')
    )

    expect(appPackageJson.finalgrade.appContract).toBe(APP_CONTRACT.id)
  })
})
