import { bootstrapApp } from './bootstrap/main.js'

const port = 3000

const { httpServer } = await bootstrapApp({})

await httpServer.start(port)
