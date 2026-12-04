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
          dir: t.dir,
          displayName: t.displayName,
          documentDataVersion: manifest.documentDataVersion,
          documentType: t.documentType,
          files: {
            pages: t.pages,
          },
          name: t.name,
          page: {
            orientation: t.orientation || 'portrait',
            overflow: t.overflow || 'hidden',
            size: t.size,
          },
          semesterOptionDefinitions: t.semesterOptions || [],
          state: t.state,
          styleOptionDefinitions: t.styleOptions || [],
          stylePresets: t.stylePresets.map((preset) => ({
            description: preset.description,
            displayName: preset.displayName,
            name: preset.name,
            // semesterOptions: Object.entries(
            //   preset.semesterOptions || {}
            // ).reduce((acc, [key, value]) => {
            //   acc[key] = {
            //     enabled: true,
            //     value,
            //   }
            //   return acc
            // }, {} as OptionValueOverrideMap),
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
          validations: t.validations || [],
        } satisfies TemplatesManifest['templates'][TemplateName]

        return templateMap
      },
      {} as TemplatesManifest['templates']
    ),
  }
}
