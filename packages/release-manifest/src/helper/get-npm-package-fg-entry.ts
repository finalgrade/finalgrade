import { runCommand } from '@repo/utils/node'
import z from 'zod'
import { NPM_PACKAGE_NAME } from '../constants/npm.js'

const PackageJsonFinlgradeEntrySchema = z.object({
  appContract: z.number().int().positive(),
})

type PackageJsonFinalGradeEntry = z.infer<
  typeof PackageJsonFinlgradeEntrySchema
>

// the app declares the contract it implements in `finalgrade.appContract` of its package.json
export const getNpmPackageFinaleGradeEntry = async (
  version: string
): Promise<PackageJsonFinalGradeEntry> => {
  const finalGradeData = await runCommand({
    args: ['view', `${NPM_PACKAGE_NAME}@${version}`, 'finalgrade', '--json'],
    command: 'npm',
  })

  const parsedFinalGradeData = PackageJsonFinlgradeEntrySchema.parse(
    JSON.parse(finalGradeData)
  )

  return parsedFinalGradeData
}
