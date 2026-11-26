import { type SpawnOptionsWithoutStdio, spawn } from 'node:child_process'

interface RunCommandOptions {
  args: string[]
  command: string
  options?: SpawnOptionsWithoutStdio
  timeoutMs?: number
}

interface RunCommandResult {
  exitCode: number
  stdout: string
  stderr: string
}

export const runCommand = ({
  args,
  command,
  options,
  timeoutMs,
}: RunCommandOptions): Promise<RunCommandResult> => {
  return new Promise<RunCommandResult>((resolve, reject) => {
    const child = spawn(command, args, {
      env: {}, // prevent child process from accessing env variables of the server-agent
      shell: false,
      stdio: 'inherit',
      ...options,
    })

    const forwardSignal = (signal: NodeJS.Signals) => {
      if (!child.killed) {
        child.kill(signal)
      }
    }

    const onSigInt = () => forwardSignal('SIGINT')

    const onSigTerm = () => forwardSignal('SIGTERM')

    process.once('SIGINT', onSigInt)
    process.once('SIGTERM', onSigTerm)

    const cleanup = () => {
      process.removeListener('SIGINT', onSigInt)
      process.removeListener('SIGTERM', onSigTerm)
    }

    child.once('error', (error) => {
      cleanup()
      reject(error)
    })

    child.once('close', (code, signal) => {
      cleanup()
      if (signal === 'SIGINT') {
        resolve({ exitCode: 130, stderr: '', stdout: '' })
        return
      }

      if (signal === 'SIGTERM') {
        resolve({ exitCode: 143, stderr: '', stdout: '' })

        return
      }

      resolve({ exitCode: code ?? 1, stderr: '', stdout: '' })
    })

    if (timeoutMs) {
      setTimeout(() => {
        child.kill('SIGTERM')
        reject(new Error(`Process timed out after ${timeoutMs} ms`))
      }, timeoutMs)
    }
  })
}
