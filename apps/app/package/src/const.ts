import { join } from 'node:path'
import pckJson from '../package.json' with { type: 'json' }

export const APP_DIST_DIR = join(import.meta.dirname, '..', 'dist')

export const APP_DIST_FRONTEND_DIR = join(APP_DIST_DIR, 'frontend')
export const APP_BUILT_IN_TEMPLATES_DIR = join(APP_DIST_DIR, 'templates')

export const NPM_PACKAGE_NAME = pckJson.name
export const APP_VERSION = pckJson.version
