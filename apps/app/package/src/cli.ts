#!/usr/bin/env node
import { bootstrapApp } from '@repo/api/index.js'
import { APP_BUILT_IN_TEMPLATES_DIR, APP_DIST_FRONTEND_DIR } from './const.js'

const run = async () => {
  const { startCli } = await bootstrapApp({
    builtInTemplatesDir: APP_BUILT_IN_TEMPLATES_DIR,
    frontendDir: APP_DIST_FRONTEND_DIR,
  })
  await startCli()
}

run()
