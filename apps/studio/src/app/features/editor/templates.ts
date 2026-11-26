import {
  PACKAGE_JSON,
  TEMPLATES,
  TEMPLATES_CSS,
  TEMPLATES_MANIFEST,
  // @ts-expect-error virtual module handled by vite-plugin-templates
} from 'virtual:templates'
import type { DocumentDataV1 } from '@repo/api/library/contracts/document-data/v1/document-data-schema.js'
import type {
  TemplatesManifestV1Input,
  TemplateV1Input,
} from '@repo/api/library/entites/templates-input/manifest-input/v1/manifest.js'
import type { TemplatePackageJson } from '@repo/api/library/entites/templates-input/template-package-json.js'
import { type JSX, useEffect, useReducer } from 'react'

export type TemplatesMap = Record<
  string,
  {
    config: TemplateV1Input
    pages: Array<{
      path: string
      component: (props: DocumentDataV1) => JSX.Element
    }>
  }
>

export let templates = TEMPLATES as TemplatesMap
export let templatesManifest = TEMPLATES_MANIFEST as TemplatesManifestV1Input
export let templatesCss = TEMPLATES_CSS as string
export const templatesPackageJson = PACKAGE_JSON as Partial<TemplatePackageJson>

const listeners = new Set<() => void>()

export const subscribeToTemplates = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useTemplateSubscription = () => {
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0)
  useEffect(() => subscribeToTemplates(forceUpdate), [])
}

if (import.meta.hot) {
  // templates.ts is the HMR boundary for virtual:templates and all its dependencies
  // (page components, CSS). When any of those change, this callback reassigns the
  // exported lets, which updates all live bindings, and notifies React components.
  import.meta.hot.accept('virtual:templates', (newMod) => {
    if (newMod) {
      templates = newMod.TEMPLATES
      templatesManifest = newMod.TEMPLATES_MANIFEST
      templatesCss = newMod.TEMPLATES_CSS
      listeners.forEach((l) => {
        l()
      })
    }
  })
}
