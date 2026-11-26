import chalk from 'chalk'

export const logger = {
  error: (...args: string[]) => {
    console.error(`${chalk.red('ERROR')}: ${args.join(' ')}`)
  },
  info: (...args: string[]) => {
    console.info(`${chalk.blue('INFO')}: ${args.join(' ')}`)
  },
  success: (...args: string[]) => {
    console.log(`${chalk.green('SUCCESS')}: ${args.join(' ')}`)
  },
  warn: (...args: string[]) => {
    console.warn(`${chalk.yellow('WARN')}: ${args.join(' ')}`)
  },
}
