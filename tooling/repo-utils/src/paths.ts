import { join } from 'node:path'

export const REPO_ROOT_DIR = join(import.meta.dirname, '../../../')

// app
const APP_DIR = join(REPO_ROOT_DIR, 'apps', 'app')
export const FRONTEND_ROOT_DIR = join(APP_DIR, 'frontend')
export const API_ROOT_DIR = join(APP_DIR, 'api')
export const TEMPLATES_ROOT_DIR = join(APP_DIR, 'templates')
export const APP_ROOT_DIR = join(APP_DIR, 'package')

// agent
const AGENT_DIR = join(REPO_ROOT_DIR, 'apps', 'agent')
export const PRIV_HELPER_ROOT_DIR = join(AGENT_DIR, 'priv-helper')
export const AGENT_ROOT_DIR = join(AGENT_DIR, 'package')

// studio
export const STUDIO_ROOT_DIR = join(REPO_ROOT_DIR, 'apps', 'studio')

// packages
const PACKAGES_DIR = join(REPO_ROOT_DIR, 'packages')

export const FONTS_ROOT_DIR = join(PACKAGES_DIR, 'fonts')
export const RELEASE_MANIFEST_ROOT_DIR = join(PACKAGES_DIR, 'release-manifest')
export const LICENSE_TOKEN_ROOT_DIR = join(PACKAGES_DIR, 'license-token')
