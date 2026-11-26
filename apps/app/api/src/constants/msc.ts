// APP_VERSION is injected at build time from apps/cli/package.json
export const APP_VERSION = process.env.APP_VERSION || '0.0.x'

export const MAINTENANCE_MODE_MAX_DURATION_MS = 1000 * 60 * 60 * 1 // 1 hour
