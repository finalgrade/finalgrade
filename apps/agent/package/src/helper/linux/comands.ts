import { runCommand } from './run-command.js'

interface PasswdEntry {
  name: string
  uid: number
  gid: number
  home: string
  shell: string
}

export const findUser = async (
  userName: string
): Promise<PasswdEntry | null> => {
  const result = await runCommand({
    args: ['passwd', userName],
    command: '/usr/bin/getent',
    timeoutMs: 5_000,
  })

  if (result.exitCode === 2) {
    return null
  }

  if (result.exitCode !== 0) {
    throw new Error(
      `Benutzerabfrage für ${userName} fehlgeschlagen: ${result.stderr}`
    )
  }

  const line = result.stdout.trim()
  const [name, , uid, gid, , home, shell] = line.split(':')

  if (!name || !uid || !gid || !home || !shell) {
    throw new Error(`Ungültige passwd-Ausgabe für ${userName}.`)
  }

  return {
    gid: Number(gid),
    home,
    name,
    shell,
    uid: Number(uid),
  }
}
