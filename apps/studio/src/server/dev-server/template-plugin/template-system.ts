import { join, relative } from 'node:path/posix'
import { TEMPLATES_PACKAGE_CSS_FILE_NAME } from '@repo/api/data-sources/store/template-files/const.js'
import { normalizePath } from 'vite'
import { TemplateRegistry } from './template-registry.js'

export class TemplateSystem {
  private templateRegistry: TemplateRegistry

  public constructor(private cwd: string) {
    this.cwd = cwd

    this.templateRegistry = new TemplateRegistry(this.cwd)
  }

  private sourceDir(): string {
    return join(this.cwd, 'src')
  }

  public async init() {
    await this.templateRegistry.loadAll()

    await this.templateRegistry.generateTemplatesManifest()
  }

  public async handleTemplateFileChange(file: string) {
    const normalized = normalizePath(file)

    if (!normalized.startsWith(this.cwd)) {
      return
    }

    if (!this.templateRegistry.isTemplateConfigFile(file)) {
      return
    }

    const hasChanged = await this.templateRegistry.loadTemplateConfigFile(file)
    if (hasChanged) {
      console.log(
        `Template config file changed: ${relative(this.cwd, normalized)}`
      )

      await this.templateRegistry.generateTemplatesManifest()
    }
  }

  public isTemplateConfigFile(file: string): boolean {
    return this.templateRegistry.isTemplateConfigFile(file)
  }

  public isGeneratedFile(file: string): boolean {
    return this.templateRegistry.isGeneratedFile(file)
  }

  public getVirtualCode(): string {
    const imports: string[] = []
    const templateEntries: string[] = []

    const packageJson = normalizePath(join(this.cwd, 'package.json'))

    const manifest = this.templateRegistry.getManifest()

    const cssPath = normalizePath(
      join(
        this.sourceDir(),
        manifest.files.style || TEMPLATES_PACKAGE_CSS_FILE_NAME
      )
    )

    imports.push(`import packageJson from ${JSON.stringify(packageJson)}`)

    imports.push(
      `import templatesCss from ${JSON.stringify(`${cssPath}?inline`)}`
    )

    this.templateRegistry.getTemplates().forEach((template, templateIdx) => {
      const pages: string[] = []

      template.release.pages.forEach((pageFile, pageIdx) => {
        const importName = `Page_${templateIdx}_${pageIdx}`
        const pagePath = normalizePath(
          join(this.sourceDir(), template.release.dir, pageFile)
        )

        imports.push(`import ${importName} from ${JSON.stringify(pagePath)}`)
        pages.push(
          `{ path: ${JSON.stringify(pageFile)}, component: ${importName} }`
        )
      })

      templateEntries.push(`
        ${JSON.stringify(template.name)}: {
          config: ${JSON.stringify(template)},
          pages: [${pages.join(', ')}],
        }
      `)
    })

    return `
      ${imports.join('\n')}

      export const PACKAGE_JSON = packageJson

      export const TEMPLATES_MANIFEST = ${JSON.stringify(manifest)}

      export const TEMPLATES_CSS = templatesCss

      export const TEMPLATES = {
        ${templateEntries.join(', ')}
      }
    `
  }
}
