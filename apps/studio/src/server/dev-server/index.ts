import { createDevServer } from './create-dev-server.js'

export interface RunStudioResult {
  start: () => Promise<void>
  close: () => void
}

export const runStudio = async ({
  cwd,
  port,
}: {
  cwd: string
  port: number
}): Promise<RunStudioResult> => {
  return await createDevServer({ cwd, port })
}
