import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { asyncFlatMap, mergeDefaults } from '@repo/utils'
import { TEMPLATES_OUTPUT_DIR_NAME } from '#api/data-sources/store/template-files/const.js'
import { Cost } from '#api/library/auth/decorators.js'
import { cleanTemplate } from '#api/library/cleaner/template.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import { getTemplateReleaseBySemester } from '#api/library/entites/templates/helper/get-template-by-date.js'
import { getTemplateStylePath } from '#api/library/entites/templates/helper/get-template-style-path.js'
import type { TemplateStylePreset } from '#api/library/entites/templates/style-presets/style-preset.js'
import type {
  Template,
  TemplateRelease,
} from '#api/library/entites/templates/template.js'
import { DEFAULT_TEMPLATE_CONFIG } from '#api/library/entites/templates/template-config.js'
import { sortSemesters } from '../school-year/helper/sort-semesters.js'
import { Service } from '../service.js'
import type { UpdateTemplateInput } from './dto/input.js'
import type {
  GetTemplateContentArgs,
  TemplateContentOutput,
  TemplateOutput,
} from './dto/output.js'

const createTemplateId = (template: Template, semesterId: Semester['id']) => {
  return `${template.name}@${semesterId}`
}

export class TemplateService extends Service {
  @Cost('HIGH')
  public async refreshTemplateList(): Promise<void> {
    const templatePackages = await this.ctx.store.templatePackages.readAll()

    const allTemplates = await this.ctx.store.templates.getAll()

    const nextTemplates = templatePackages.flatMap((templatePackage) =>
      Object.values(templatePackage.manifest.templates).flatMap((template) => {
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
          displayName: template.displayName,
          documentType: template.documentType,

          name: template.name,
          package: templatePackage.package,
          releases: template.releases.map((release) => {
            return {
              dir: release.dir,
              documentDataVersion: release.documentDataVersion,
              files: {
                pages: release.files.pages,
                style: release.files.style,
              },
              semesterOptionDefinitions: release.semesterOptionDefinitions,
              styleOptionDefinitions: release.styleOptionDefinitions,
              stylePresets: release.stylePresets.map((preset) => ({
                description: preset.description,
                displayName: preset.displayName,
                name: preset.name as TemplateStylePreset['name'],
                // semesterOptions: preset.semesterOptions,
                styleOptions: preset.styleOptions,
              })),
              validations: release.validations,
              validFromSemester: release.validFromSemester,
            } satisfies TemplateRelease
          }),
          updatedAt: now,
        })
      })
    )

    await this.ctx.store.templates.upsert(nextTemplates)
  }

  public async list(schoolYearId: SchoolYearId): Promise<TemplateOutput[]> {
    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: [schoolYearId],
    })

    const templates = await this.ctx.store.templates.getAll()

    return templates.flatMap((template) => {
      return semesters
        .toSorted(sortSemesters)
        .flatMap((semester, semesterIndex) => {
          const templateRelease = getTemplateReleaseBySemester({
            schoolYearId,
            semesterIndex,
            templateReleases: template.releases,
          })

          if (!templateRelease) {
            return []
          }

          // Return HTML with CSS embedded in a style tag
          return {
            config: mergeDefaults(DEFAULT_TEMPLATE_CONFIG, template.config),
            description: template.description,
            dir: templateRelease.dir,
            displayName: template.displayName,
            documentDataVersion: templateRelease.documentDataVersion,
            documentType: template.documentType,
            id: createTemplateId(template, semester.id),
            name: template.name,
            package: template.package,
            schoolYearId: semester.schoolYearId,
            semesterId: semester.id,
            semesterOptionDefinitions:
              templateRelease.semesterOptionDefinitions,
            styleOptionDefinitions: templateRelease.styleOptionDefinitions,
            stylePresets: templateRelease.stylePresets,
            validations: templateRelease.validations,
            validFromSemester: templateRelease.validFromSemester,
          } satisfies TemplateOutput
        })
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

  public async getTemplateContent({
    schoolYearId,
    templateNames,
  }: GetTemplateContentArgs): Promise<TemplateContentOutput[]> {
    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: [schoolYearId],
    })

    if (semesters.length === 0) {
      return []
    }

    const templates = await this.ctx.store.templates.getAll()

    const filteredTemplates = templates.filter((t) =>
      templateNames.includes(t.name)
    )

    if (filteredTemplates.length === 0) {
      return []
    }

    return asyncFlatMap(filteredTemplates, async (template) => {
      const packageDistDir = join(
        template.package.rootDir,
        TEMPLATES_OUTPUT_DIR_NAME
      )

      return asyncFlatMap(
        semesters.toSorted(sortSemesters),
        async (semester, semesterIndex) => {
          const templateRelease = getTemplateReleaseBySemester({
            schoolYearId,
            semesterIndex,
            templateReleases: template.releases,
          })

          if (!templateRelease) {
            return []
          }

          const templateRootDir = join(packageDistDir, templateRelease.dir)

          const pageContents = await Promise.all(
            templateRelease.files.pages.map(async (file) => {
              return readFile(join(templateRootDir, file), {
                encoding: 'utf-8',
              })
            })
          )

          const cssContent = await readFile(
            getTemplateStylePath(template, templateRelease),
            'utf-8'
          )

          return {
            config: mergeDefaults(DEFAULT_TEMPLATE_CONFIG, template.config),
            css: cssContent,
            id: createTemplateId(template, semester.id),
            name: template.name,
            pages: pageContents.filter((p) => p !== null),
            schoolYearId,
            semesterId: semester.id,
          }
        }
      )
    })
  }
}
