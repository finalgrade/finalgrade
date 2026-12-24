import type { OptionValueOverrideMap } from '#api/library/entites/templates/options/option-override.js'
import type { TemplateName } from '#api/library/entites/templates/template.js'
import type { TemplatesManifest } from '../../../entites/templates-input/templates-manifest.js'
import type { TemplatesManifestV1Input } from './manifest.js'

export const fromManifestV1 = (
  manifest: TemplatesManifestV1Input
): TemplatesManifest => {
  return {
    ...manifest,
    templates: Object.entries(manifest.templates).reduce(
      (templateMap, [templateName, t]) => {
        templateMap[templateName] = {
          description: t.description,
          displayName: t.displayName,
          documentType: t.documentType,
          name: templateName as TemplateName,
          releases: Object.values(t.releases).map((release) => {
            return {
              dir: release.dir,
              documentDataVersion: release.documentDataVersion,
              files: {
                component: release.component,
                style: release.style,
              },
              semesterOptionDefinitions: release.semesterOptions || [],
              state: release.state,
              styleOptionDefinitions: release.styleOptions || [],
              stylePresets: release.stylePresets.map((preset) => ({
                description: preset.description,
                displayName: preset.displayName,
                name: preset.name,
                styleOptions: Object.entries(preset.styleOptions || {}).reduce(
                  (acc, [key, value]) => {
                    acc[key] = {
                      enabled: true,
                      value,
                    }
                    return acc
                  },
                  {} as OptionValueOverrideMap
                ),
              })),
              validations: release.validations || [],
              validFromSemester: release.validFrom,
            } satisfies TemplatesManifest['templates'][TemplateName]['releases'][number]
          }),
        } satisfies TemplatesManifest['templates'][TemplateName]

        return templateMap
      },
      {} as TemplatesManifest['templates']
    ),
  }
}
