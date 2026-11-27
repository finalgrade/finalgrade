import { type SpawnOptionsWithoutStdio, spawn } from 'node:child_process'

interface RunCommandOptions {
  args: string[]
  command: string
  options?: SpawnOptionsWithoutStdio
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
}: RunCommandOptions): Promise<string> => {
  // capture the real call site before spawning
  const callSite = new Error()

  return new Promise<string>((resolve, reject) => {
    const child = spawn(command, args, {
      ...options,
      env: options?.env ?? {}, // prevent child process from accessing env variables of the server-agent by default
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
