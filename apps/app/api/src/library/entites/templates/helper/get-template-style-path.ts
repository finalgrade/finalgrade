import { join } from 'node:path'
import { TEMPLATES_OUTPUT_DIR_NAME } from '#api/data-sources/store/template-files/const.js'
import type { Template, TemplateRelease } from '../template.js'

export const getTemplateStylePath = (
  template: Template,
  release: TemplateRelease
): string => {
  const packageDistDir = join(
    template.package.rootDir,
    TEMPLATES_OUTPUT_DIR_NAME
  )
  return join(packageDistDir, release.dir, release.files.style)
}
