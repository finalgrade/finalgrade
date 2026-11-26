import { runCommand } from '@repo/utils/node'
import { BIN } from '#priv-helper/library/constant/bin.js'

const EXPOSURE_LEVEL_REGEX = /Overall exposure level for .*: (\d+(?:\.\d+)?)/

// systemd-analyze security scores 0 (fully hardened) to 10 (fully exposed) - lower is safer.
export const checkServiceRiskLevel = async (
  serviceFilePath: string
): Promise<number> => {
  const output = await runCommand({
    args: ['security', '--no-pager', serviceFilePath],
    command: BIN.systemdAnalyze,
  })

  const match = output.match(EXPOSURE_LEVEL_REGEX)

  if (!match) {
    throw new Error(`Could not determine exposure level for ${serviceFilePath}`)
  }

  return Number(match[1])
}

export const verifyServiceUnit = async (
  unitName: string,
  minRiskLevel = 1.2
): Promise<void> => {
  await runCommand({
    args: ['verify', unitName],
    command: BIN.systemdAnalyze,
  })

  const riskLevel = await checkServiceRiskLevel(unitName)

  if (riskLevel > minRiskLevel) {
    throw new Error(
      `Service ${unitName} has a high exposure level of ${riskLevel}. Please review the service configuration.`
    )
  }
}
