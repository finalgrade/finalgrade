import pckJson from '../../package.json' with { type: 'json' }

export const NPM_PACKAGE_NAME = pckJson.name
export const APP_VERSION = pckJson.version
