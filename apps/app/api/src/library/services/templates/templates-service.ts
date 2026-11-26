import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { asyncFlatMap, mergeDefaults, tryCatch } from '@repo/utils'
import { TEMPLATES_OUTPUT_DIR_NAME } from '#api/data-sources/store/template-files/const.js'
import { Cost } from '#api/library/auth/decorators.js'
import { cleanTemplate } from '#api/library/cleaner/template.js'
import { PAPER_SIZES } from '#api/library/entites/templates/paper-sizes.js'
import type { TemplateStylePreset } from '#api/library/entites/templates/style-presets/style-preset.js'
import type { Template } from '#api/library/entites/templates/template.js'
import { DEFAULT_TEMPLATE_CONFIG } from '#api/library/entites/templates/template-config.js'
import { Service } from '../service.js'
import type { UpdateTemplateInput } from './dto/input.js'
import type { TemplateContentOutput, TemplateOutput } from './dto/output.js'

export class TemplateService extends Service {
  @Cost('HIGH')
  public async refreshTemplateList(): Promise<void> {
    const templatePackages = await this.ctx.store.templatePackages.readAll()

    const allTemplates = await this.ctx.store.templates.getAll()

    const nextTemplates = templatePackages.flatMap((templatePackage) =>
      Object.values(templatePackage.manifest.templates).map((template) => {
        const existingTemplate = allTemplates.find(
          (t) => t.name === template.name
        )

        const now = new Date()

        return cleanTemplate({
          config: mergeDefaults(
            DEFAULT_TEMPLATE_CONFIG,
            existingTemplate?.config
          ),
          createdAt: existingTemplate?.createdAt || now,
          description: template.description,
          dir: template.dir,
          displayName: template.displayName,
          documentDataVersion: template.documentDataVersion,
          documentType: template.documentType,
          files: {
            pages: template.files.pages,
          },
          name: template.name,
          package: templatePackage.package,
          page: {
            orientation: template.page.orientation,
            overflow: template.page.overflow,
            size: template.page.size,
          },
          semesterOptionDefinitions: template.semesterOptionDefinitions,
          styleOptionDefinitions: template.styleOptionDefinitions,
          stylePresets: template.stylePresets.map((preset) => ({
            description: preset.description,
            displayName: preset.displayName,
            name: preset.name as TemplateStylePreset['name'],
            // semesterOptions: preset.semesterOptions,
            styleOptions: preset.styleOptions,
          })),
          updatedAt: now,
          validations: template.validations,
        })
      })
    )

    await this.ctx.store.templates.upsert(nextTemplates)
  }

  public async list(): Promise<TemplateOutput[]> {
    const templates = await this.ctx.store.templates.getAll()

    return asyncFlatMap(templates, async (template) => {
      const paperSize = PAPER_SIZES[template.page.size] || PAPER_SIZES.A4

      // Return HTML with CSS embedded in a style tag
      return {
        config: mergeDefaults(DEFAULT_TEMPLATE_CONFIG, template.config),
        description: template.description,
        displayName: template.displayName,
        documentDataVersion: template.documentDataVersion,
        documentType: template.documentType,
        name: template.name,
        package: template.package,
        page: {
          heightMm:
            template.page.orientation === 'landscape'
              ? paperSize.widthMm
              : paperSize.heightMm,
          orientation: template.page.orientation,
          overflow: template.page.overflow,
          size: template.page.size,
          widthMm:
            template.page.orientation === 'landscape'
              ? paperSize.heightMm
              : paperSize.widthMm,
        },
        semesterOptionDefinitions: template.semesterOptionDefinitions,
        styleOptionDefinitions: template.styleOptionDefinitions,
        stylePresets: template.stylePresets,
        validations: template.validations,
      } satisfies TemplateOutput
    })
  }

  public async update(
    inputs: UpdateTemplateInput[]
  ): Promise<Template['name'][]> {
    const templates = await this.ctx.store.templates.getAll()

    const nextTemplates = inputs.flatMap((input) => {
      const existing = templates.find((t) => t.name === input.name)

      if (!existing) {
        return []
      }

      const updatedTemplate = cleanTemplate({
        ...existing,
        config: input.config,
        updatedAt: new Date(),
      })

      return updatedTemplate
    })

    await this.ctx.store.templates.upsert(nextTemplates)

    return nextTemplates.map((input) => input.name)
  }

  public async getTemplateContent(
    templateNames: Template['name'][]
  ): Promise<TemplateContentOutput[]> {
    const templates = await this.ctx.store.templates.getAll()

    const filteredTemplates = templates.filter((t) =>
      templateNames.includes(t.name)
    )

    // todo group templates by package to avoid reading css file over and over again

    return asyncFlatMap(filteredTemplates, async (template) => {
      const packageDistDir = join(
        template.package.rootDir,
        TEMPLATES_OUTPUT_DIR_NAME
      )
      const templateRootDir = join(packageDistDir, template.dir)

      const pageContents = await Promise.all(
        template.files.pages.map(async (file) => {
          return readFile(join(templateRootDir, file), {
            encoding: 'utf-8',
          })
        })
      )

      const styleFile = join(packageDistDir, template.package.files.style)

      const cssContent = await tryCatch(() =>
        readFile(styleFile, {
          encoding: 'utf-8',
        })
      )

      // Return HTML with CSS embedded in a style tag
      return {
        config: mergeDefaults(DEFAULT_TEMPLATE_CONFIG, template.config),
        css: cssContent.value || '',
        name: template.name,
        pages: pageContents.filter((p) => p !== null),
      }
    })
  }
}
