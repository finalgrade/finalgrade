import { appendFileSync } from 'node:fs'

export const setGithubOutput = (name: string, value: string) => {
  appendFileSync(process.env.GITHUB_OUTPUT!, `${name}=${value}\n`)
}
