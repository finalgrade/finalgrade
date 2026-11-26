import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { readJson } from 'fs-extra/esm'
import z from 'zod'

const PackageJsonSchema = z.object({
  name: z.string(),
  version: z.string(),
})

type PackageJson = z.infer<typeof PackageJsonSchema>

export const readPackageJson = async (
  rootPath: string
): Promise<PackageJson> => {
  const packageJsonPath = join(rootPath, 'package.json')
  const packageJson = await readJson(packageJsonPath)
  return PackageJsonSchema.parse(packageJson)
}

export const updatePackageJsonVersion = async (
  rootPath: string,
  version: string
): Promise<void> => {
  const packageJsonPath = join(rootPath, 'package.json')
  const packageJson = await readFile(packageJsonPath, 'utf8')
  const updatedPackageJson = packageJson.replace(
    /"version":\s*"[^"]*"/,
    `"version": "${version}"`
  )
  await writeFile(packageJsonPath, updatedPackageJson, 'utf8')
}
