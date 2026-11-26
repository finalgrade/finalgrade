import type { License } from '../entites/license/license.js'

export interface LicenseContext {
  license: {
    get: () => Promise<License | null>
  }
}
