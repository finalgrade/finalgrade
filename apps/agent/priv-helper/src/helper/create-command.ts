import { text } from 'node:stream/consumers'
import { getByKey } from '@repo/utils'
import { runCommand } from '@repo/utils/node'
import type z from 'zod'
import type { ZodType, ZodVoid } from 'zod'
import {
  DEV_PRIV_HELPER_PATH,
  IS_DEV,
} from '#priv-helper/library/constant/dev.js'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import { BIN } from '../library/constant/bin.js'

export interface CommandConfig<I extends ZodType, O extends ZodType = ZodVoid> {
  inputSchema: I
  outputSchema?: O
}

export type Commands = Record<string, CommandConfig<ZodType, ZodType>>

export interface CommandResult<T extends Commands> {
  /**
   * CLI entry point.
   *
   * Expected:
   *   echo '<json>' | node script.js <command-name>
   *
   * The input is passed via stdin, because argv is visible to other users (ps) and is written to the sudo log.
   */
  run: (
    actions: {
      [K in keyof T]: (
        options: z.infer<T[K]['inputSchema']>
      ) => Promise<z.infer<T[K]['outputSchema']>>
    }
  ) => Promise<void>

  /**
   * Client API for invoking commands programmatically.
   */
  client: {
    [K in keyof T]: (
      options: z.infer<T[K]['inputSchema']>
    ) => Promise<z.infer<T[K]['outputSchema']>>
  }
}

export const defineCommand = <T extends ZodType>(
  config: CommandConfig<T>
): CommandConfig<T> => {
  return config
}

export const createCommands = <
  const T extends Record<string, CommandConfig<ZodType, ZodType>>,
>(
  commands: T
): CommandResult<T> => {
  const run: CommandResult<T>['run'] = async (
    commandActions
  ): Promise<void> => {
    const [commandName] = process.argv.slice(2)

    if (!commandName) {
      throw new Error('Missing command name')
    }

    const command = getByKey(commands, commandName)

    if (!command) {
      throw new Error(`Unknown command: ${commandName}`)
    }

    const action = getByKey(commandActions, commandName)

    if (!action) {
      throw new Error(`No action provided for command: ${commandName}`)
    }

    // an empty stdin (e.g. systemd ExecStartPre) means no input
    const inputJson = process.stdin.isTTY
      ? ''
      : (await text(process.stdin)).trim()

    let input: unknown

    try {
      input = inputJson === '' ? null : JSON.parse(inputJson)
    } catch {
      throw new Error('Invalid JSON passed as input')
    }

    const parsed = command.inputSchema.parse(input === null ? undefined : input)

    const result = await action(parsed as any)

    if (command.outputSchema) {
      const parsedResult = command.outputSchema.parse(result)

      console.log(JSON.stringify(parsedResult))
    }
  }

  const client = {} as CommandResult<T>['client']

  Object.entries(commands).forEach(([commandName, command]) => {
    client[commandName as keyof T] = (async (options: unknown) => {
      const parsed = command.inputSchema.parse(options)

      const stdin = JSON.stringify(parsed) ?? 'null'
      const commandArgs = [commandName]

      let result: string

      if (IS_DEV) {
        result = await runCommand({
          args: [DEV_PRIV_HELPER_PATH, ...commandArgs],
          command: BIN.node,
          stdin,
        })
      } else {
        // In production, we need to run the helper with sudo
        // -n is used to prevent sudo from prompting for a password, which would hang the process if it were run in a non-interactive environment.
        result = await runCommand({
          args: [
            '-n',
            FILE_SYSTEM_ENTRIES.agentInstallation.binPrivHelper.path,
            ...commandArgs,
          ],
          command: BIN.sudo,
          stdin,
        })
      }

      if (command.outputSchema) {
        const parsedResult = command.outputSchema.parse(JSON.parse(result))
        return parsedResult
      }
    }) as CommandResult<T>['client'][keyof T]
  })

  return {
    client,
    run,
  }
}
