import { APP_CONTRACT } from './app-contract.js'

export const APP_EXIT_CODES = {
  DO_NOT_RESTART: APP_CONTRACT.restartPreventExitStatus,
  GENERIC_FAILURE: 1,
  OK: 0,
} as const
