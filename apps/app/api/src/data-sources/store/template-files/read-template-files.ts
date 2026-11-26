import { readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { tryCatch } from '@repo/utils'
import {
  fromTemplatesManifestInput,
  TemplateManifestInputSchema,
} from '#api/library/entites/templates-input/manifest-input/template-manifest-input.js'
import type { TemplatesPackage } from '#api/library/entites/templates-input/template-package.js'
import { TemplatePackageJsonSchema } from '#api/library/entites/templates-input/template-package-json.js'
import type { TemplatesManifest } from '#api/library/entites/templates-input/templates-manifest.js'
import {
  TEMPLATES_MANIFEST_FILE_NAME,
  TEMPLATES_OUTPUT_DIR_NAME,
  TEMPLATES_PACKAGE_CSS_FILE_NAME,
} from './const.js'

const readPackageInfo = async (
  packageRootDir: string
): Promise<TemplatesPackage> => {
  const packageJSON = await tryCatch(async () => {
    const packageJSONstring = await readFile(
      join(packageRootDir, 'package.json'),
      'utf-8'
    )

    return TemplatePackageJsonSchema.parse(JSON.parse(packageJSONstring))
  })

  if (packageJSON.error) {
    return {
      description: '',
      files: {
        style: TEMPLATES_PACKAGE_CSS_FILE_NAME,
      },
      name: 'unknown-package' as TemplatesPackage['name'],
      rootDir: packageRootDir,
      version: '0.0.0',
    }
  }

  return {
    rootDir: packageRootDir,
    ...packageJSON.value,
    files: {
      style: TEMPLATES_PACKAGE_CSS_FILE_NAME,
    },
  }
}

interface TemplateFileResult {
  package: TemplatesPackage
  manifest: TemplatesManifest
}

export const readTemplates = async ({
  appTemplateDir,
  builtInTemplatesDir,
}: {
  appTemplateDir: string
  builtInTemplatesDir: string
}): Promise<TemplateFileResult[]> => {
  const allTemplateDirs = [builtInTemplatesDir, appTemplateDir]

  const templatePackages: TemplatesPackage[] = []

  for (const templateDir of allTemplateDirs) {
    const manifestFile = join(
      templateDir,
      TEMPLATES_OUTPUT_DIR_NAME,
      TEMPLATES_MANIFEST_FILE_NAME
    )

    const manifestFileStat = await stat(manifestFile).catch(() => null)

    if (!manifestFileStat?.isFile()) {
      continue
    }

    const packageInfo = await readPackageInfo(templateDir)
    templatePackages.push(packageInfo)
  }

  templatePackages.push({
    description: 'local templates',
    files: {
      style: TEMPLATES_PACKAGE_CSS_FILE_NAME,
    },
    name: 'local-templates' as TemplatesPackage['name'],
    rootDir: appTemplateDir,
    version: '0.0.0',
  })

  const result: Array<TemplateFileResult | null> = await Promise.all(
    templatePackages.map(async (templatePackage) => {
      const manifestFile = join(
        templatePackage.rootDir,
        TEMPLATES_OUTPUT_DIR_NAME,
        TEMPLATES_MANIFEST_FILE_NAME
      )

      const manifestFileContent = await tryCatch(() =>
        readFile(manifestFile, 'utf-8')
      )

      if (manifestFileContent.error) {
        return null
      }

      const unparsedManifestContent = await tryCatch(() =>
        JSON.parse(manifestFileContent.value)
      )

      if (unparsedManifestContent.error) {
        return null
      }

      const parsedManifestContent = TemplateManifestInputSchema.safeParse(
        unparsedManifestContent.value
      )

      if (!parsedManifestContent.success) {
        return null
      }

      const templateManifest = fromTemplatesManifestInput(
        parsedManifestContent.data
      )

      return {
        manifest: templateManifest,
        package: templatePackage,
      } satisfies TemplateFileResult
    })
  )

  return result.filter((r) => r !== null)
}
