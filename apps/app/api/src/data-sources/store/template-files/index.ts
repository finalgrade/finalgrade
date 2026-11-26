import type { TemplatePackageStore } from '#api/library/context/stores.js'
import type { SystemContext } from '#api/library/context/system/system-ctx.js'
import { readTemplates } from './read-template-files.js'

export const createTemplatePackageStore = (
  systemCtx: SystemContext
): TemplatePackageStore => {
  const templateStore: TemplatePackageStore = {
    readAll: async () => {
      return readTemplates({
        appTemplateDir: systemCtx.paths.appTemplateDir,
        builtInTemplatesDir: systemCtx.builtInTemplatesDir,
      })
    },
  }

  return templateStore
}
