import { exactRegex } from '@rolldown/pluginutils'
import { normalizePath, type Plugin, type ViteDevServer } from 'vite'
import { TemplateSystem } from './template-system.js'

export function templatesPlugin(options: {
  cwd: string // Basis-Ordner für Templates
}): Plugin {
  const cwd = normalizePath(options.cwd)

  const virtualModuleId = 'virtual:templates'
  // prefix the module ID with \0. This prevents other plugins from trying to process it.
  const resolvedVirtualModuleId = `\0${virtualModuleId}`

  const templateSystem = new TemplateSystem(cwd)
  let server: ViteDevServer

  const invalidateVirtualModule = () => {
    const mod = server.moduleGraph.getModuleById(resolvedVirtualModuleId)
    if (mod) {
      server.moduleGraph.invalidateModule(mod)
      return [mod]
    }
    return []
  }

  return {
    buildStart: async () => {
      await templateSystem.init()
    },

    configureServer: (s) => {
      server = s
      s.watcher.add(cwd)
    },

    async handleHotUpdate(ctx) {
      const file = normalizePath(ctx.file)

      if (!file.startsWith(cwd)) {
        return undefined
      }

      // Suppress generated manifest file — handled via template config changes
      if (templateSystem.isGeneratedFile(file)) {
        return []
      }

      // Template config changed: reload registry + regenerate manifest + update virtual module
      if (templateSystem.isTemplateConfigFile(file)) {
        await templateSystem.handleTemplateFileChange(file)
        return invalidateVirtualModule()
      }

      // Page tsx files, CSS and others: let Vite's HMR propagate naturally
      return undefined
    },

    load: {
      filter: { id: exactRegex(resolvedVirtualModuleId) },
      handler() {
        return templateSystem.getVirtualCode()
      },
    },
    name: 'vite-plugin-templates',

    resolveId: {
      filter: { id: exactRegex(virtualModuleId) },
      handler() {
        return resolvedVirtualModuleId
      },
    },
  }
}
