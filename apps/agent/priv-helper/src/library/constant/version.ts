import { CalVerSchema } from '@repo/utils'
import AgentPackageJson from './../../../../../agent/package/package.json' with {
  type: 'json',
}

export const AGENT_VERSION = CalVerSchema.parse(AgentPackageJson.version)
