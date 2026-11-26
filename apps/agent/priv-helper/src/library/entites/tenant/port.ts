import z from 'zod'

const MIN_PORT = 20000
const MAX_PORT = 29999

export const PortSchema = z.number().int().min(MIN_PORT).max(MAX_PORT)

export const findNextAvailablePort = (usedPorts: number[]): number => {
  const sortedUsedPorts = usedPorts.sort((a, b) => a - b)

  let nextPort = MIN_PORT

  for (const port of sortedUsedPorts) {
    if (port === nextPort) {
      nextPort++
    } else if (port > nextPort) {
      break
    }
  }

  if (nextPort > MAX_PORT) {
    throw new Error('No available ports in the range')
  }

  return nextPort
}
