import { copyFile, stat, writeFile } from 'node:fs/promises'
import { join, parse } from 'node:path'
import {
  TEMPLATES_MANIFEST_FILE_NAME,
  TEMPLATES_OUTPUT_DIR_NAME,
} from '@repo/api/data-sources/store/template-files/const.js'
import { ensureDir, remove } from 'fs-extra/esm'
import { TemplateRegistry } from '../template-plugin/template-registry.js'
import { bundleTemplatePageWithoutReact } from './bundle.js'

export const buildTemplates = async ({ cwd }: { cwd: string }) => {
  const sourceDir = join(cwd, 'src')
  const outputDir = join(cwd, TEMPLATES_OUTPUT_DIR_NAME)

  const templateRegistry = new TemplateRegistry(cwd)
  await templateRegistry.loadAll()
  const manifest = await templateRegistry.generateTemplatesManifest()

  const styleFile = join(sourceDir, manifest.files.style)

  const styleFileStat = await stat(styleFile).catch(() => null)

  if (!styleFileStat) {
    console.error(`Templates style file not found at ${styleFile}`)
    process.exit(1)
  }

  await remove(outputDir)
  await ensureDir(outputDir)

  await copyFile(styleFile, join(outputDir, manifest.files.style))

  for (const [templateName, template] of Object.entries(manifest.templates)) {
    await ensureDir(join(outputDir, template.dir))

    await Promise.all(
      template.pages.map(async (file) => {
        const pageBundle = await bundleTemplatePageWithoutReact({
          pageFile: file,
          templateRootDir: join(sourceDir, template.dir),
        })

        if (!pageBundle) {
          console.error(
            `Error rendering template page ${file} for template ${template.name}`
          )
          process.exit(1)
        }

        const jsFileName = `${parse(file).name}.js`
        const pageFile = join(outputDir, template.dir, jsFileName)
        await writeFile(pageFile, pageBundle, { encoding: 'utf-8' })

        manifest.templates[templateName].pages[template.pages.indexOf(file)] =
          jsFileName
      })
    )

    // Write the updated manifest file to the dist directory
    await writeFile(
      join(outputDir, TEMPLATES_MANIFEST_FILE_NAME),
      JSON.stringify(manifest, null, 2),
      { encoding: 'utf-8' }
    )
  }
}
