import { LICENSE_URL } from '../constants/web.js'

export const getLicenseUrl = (licenseId: string): string => {
  return `${LICENSE_URL}/${licenseId}.json`
}
