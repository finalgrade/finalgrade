import { join, relative } from 'node:path/posix'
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

    imports.push(`import packageJson from ${JSON.stringify(packageJson)}`)

    this.templateRegistry.getTemplates().forEach((template, templateIdx) => {
      const pages: string[] = []
      const cssName = `Style_${templateIdx}`
      const cssPath = normalizePath(
        join(this.sourceDir(), template.release.dir, template.release.style)
      )
      imports.push(
        `import ${cssName} from ${JSON.stringify(`${cssPath}?inline`)}`
      )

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
          config: ${JSON.stringify(manifest.templates[template.name])},
          css: ${cssName},
          pages: [${pages.join(', ')}],
        }
      `)
    })

    return `
      ${imports.join('\n')}

      export const PACKAGE_JSON = packageJson

      export const TEMPLATES_MANIFEST = ${JSON.stringify(manifest)}

      export const TEMPLATES = {
        ${templateEntries.join(', ')}
      }
    `
  }
}
