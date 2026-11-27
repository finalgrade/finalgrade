import { type SpawnOptionsWithoutStdio, spawn } from 'node:child_process'

interface RunCommandOptions {
  args: string[]
  command: string
  options?: SpawnOptionsWithoutStdio
  keepEnv?: boolean
  timeoutMs?: number
  // written to stdin of the child process
  stdin?: string
}

export const runCommand = ({
  args,
  command,
  options,
  stdin,
  timeoutMs,
  keepEnv,
}: RunCommandOptions): Promise<string> => {
  // capture the real call site before spawning
  const callSite = new Error()

  const env = options?.env ?? keepEnv ? undefined : {} // prevent child process from accessing env variables of the server-agent by default

  return new Promise<string>((resolve, reject) => {
    const child = spawn(command, args, {
      ...options,
      env,
      shell: false,
      stdio: 'pipe',
      timeout: timeoutMs,
      windowsHide: true,
    })

    let stdout = ''
    let stderr = ''

    if (stdin !== undefined) {
      // ignore EPIPE when the child exits before reading its stdin; the exit code is reported below
      child.stdin.on('error', () => {})
      child.stdin.end(stdin)
    }

    child.stdout.on('data', (data: Buffer) => {
      stdout += data.toString()
    })

    child.stderr.on('data', (data: Buffer) => {
      stderr += data.toString()
    })

    child.on('error', (error) => {
      reject(
        new Error(`${error.message}\n${stdout}${stderr}`, { cause: error })
      )
    })

    child.on('close', (code) => {
      if (code === 0) {
        resolve(stdout.trim())
        return
      }

      reject(
        new Error(`Process exited with code ${code}\n${stdout}${stderr}`, {
          cause: callSite,
        })
      )
    })
  })
}
