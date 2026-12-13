import { copyFile, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { join, parse } from 'node:path'
import {
  TEMPLATES_MANIFEST_FILE_NAME,
  TEMPLATES_OUTPUT_DIR_NAME,
} from '@repo/api/data-sources/store/template-files/const.js'
import { FileNameSchema, getByKey } from '@repo/utils'
import { copy, ensureDir, move, pathExists, remove } from 'fs-extra/esm'
import PQueue from 'p-queue'
import { normalizePath } from 'vite'
import { TEMPLATE_STYLE_FILE_NAME } from '../../../app/lib/const.js'
import {
  RELEASE_MANIFEST_FILE_NAME,
  RELEASES_DIR,
} from '../template-plugin/const.js'
import { TemplateReleaseManifestSchema } from '../template-plugin/release-manifest.js'
import { TemplateRegistry } from '../template-plugin/template-registry.js'
import { bundleTemplatePageWithoutReact } from './bundle.js'

const runSequentially = async <T>(
  items: T[],
  task: (item: T, index: number) => Promise<void>
) => {
  const queue = new PQueue({ concurrency: 1 })
  await queue.addAll(
    items.map((item, index) => async () => {
      try {
        await task(item, index)
      } catch (error) {
        queue.pause()
        throw error
      }
    })
  )
}

export const buildTemplates = async ({ cwd }: { cwd: string }) => {
  const sourceDir = join(cwd, 'src')
  const releasesDir = join(cwd, RELEASES_DIR)
  const outputDir = join(cwd, TEMPLATES_OUTPUT_DIR_NAME)

  const registry = new TemplateRegistry(cwd)
  await registry.loadAll()
  const generated = await registry.generateTemplatesManifest()

  const manifest = {
    ...generated,
    ...registry.getManifest({ includeHistorical: true }),
  }

  const stagingDir = await mkdtemp(join(cwd, '.template-build-'))

  try {
    const templates = registry.getTemplates()
    const dirNames = new Set<string>()

    await runSequentially(templates, async (template) => {
      const { name, release } = template

      const dirName = FileNameSchema.parse(name).toLowerCase()

      if (dirNames.has(dirName)) {
        throw new Error(`Conflicting template release directory: ${dirName}`)
      }
      dirNames.add(dirName)

      const releaseName = `${release.validFrom.schoolYearId}-${release.validFrom.semesterIndex}`
      const dir = normalizePath(join(RELEASES_DIR, dirName, releaseName))
      const target = join(cwd, dir)
      const staged = join(stagingDir, dirName, releaseName)
      const pages = release.pages.map((file) => `${parse(file).name}.js`)

      if (
        new Set(pages.map((page) => page.toLowerCase())).size !== pages.length
      ) {
        throw new Error(`Conflicting page bundle names for template ${name}`)
      }

      await ensureDir(staged)

      const sourceStyleFile = join(sourceDir, release.dir, release.style)
      const stagedStyleFile = join(staged, release.style)

      await ensureDir(join(staged, parse(release.style).dir))

      await copyFile(sourceStyleFile, stagedStyleFile)

      await runSequentially(release.pages, async (file, i) => {
        const bundle = await bundleTemplatePageWithoutReact({
          pageFile: file,
          templateRootDir: join(sourceDir, release.dir),
        })

        if (!bundle) {
          throw new Error(
            `Error rendering template page ${file} for template ${name}`
          )
        }

        await writeFile(join(staged, pages[i]), bundle, 'utf8')
      })

      const builtRelease = {
        ...release,
        dir,
        pages,
        style: release.style ?? TEMPLATE_STYLE_FILE_NAME,
      }

      await writeFile(
        join(staged, RELEASE_MANIFEST_FILE_NAME),
        TemplateReleaseManifestSchema.toStore(
          { ...template, release: builtRelease },
          'readable'
        ),
        'utf8'
      )

      if (await pathExists(target)) {
        const existing = TemplateReleaseManifestSchema.fromStore(
          await readFile(join(target, RELEASE_MANIFEST_FILE_NAME), 'utf8')
        )
        if (
          existing.name !== name ||
          existing.release.validFrom.schoolYearId !==
            release.validFrom.schoolYearId ||
          existing.release.validFrom.semesterIndex !==
            release.validFrom.semesterIndex
        ) {
          throw new Error(
            `Release directory belongs to another release: ${target}`
          )
        }
        await remove(target)
      }

      await ensureDir(join(releasesDir, name))
      await move(staged, target)

      const entry = getByKey(manifest.templates, name)

      if (!entry) {
        throw new Error(`Missing template entry in manifest for ${name}`)
      }

      const index = entry.releases.findIndex(
        (item) =>
          item.validFrom.schoolYearId === release.validFrom.schoolYearId &&
          item.validFrom.semesterIndex === release.validFrom.semesterIndex
      )

      if (index < 0) {
        throw new Error(
          `Current release missing from manifest for template ${name}`
        )
      }

      entry.releases[index] = builtRelease
    })

    await ensureDir(releasesDir)
    await remove(outputDir)
    await ensureDir(outputDir)
    await copy(releasesDir, join(outputDir, RELEASES_DIR))
    await writeFile(
      join(outputDir, TEMPLATES_MANIFEST_FILE_NAME),
      JSON.stringify(manifest, null, 2),
      'utf8'
    )
  } finally {
    await remove(stagingDir)
  }
}
