import type { Font } from '@repo/api/library/entites/font/font.js'
import { DOCUMENT_PREVIEW_STYLES, DocumentView } from '@repo/document-view'
import {
  buildFontFaceCss,
  buildFontVarsCss,
  FONT_REGISTRY,
} from '@repo/template-fonts'
import { getByKey } from '@repo/utils'
import { type FC, useEffect, useReducer } from 'react'
import { last } from 'remeda'
import { useDocumentData } from '../store/hooks.js'
import { useStudioStore } from '../store/store.js'
import { subscribeToTemplates, templates } from '../templates.js'
import { injectFontStylesToTarget } from './inject-font-styles-to-target.js'
import { ShadowTemplateRoot } from './shadow-template-root.js'

const fonts: Font[] = FONT_REGISTRY.map(
  (font) =>
    ({
      ...font,
      id: font.id as Font['id'],
      source: 'system',
    }) satisfies Font
)

const Root: FC<{
  children?: React.ReactNode
}> = ({ children }) => {
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0)
  useEffect(() => subscribeToTemplates(forceUpdate), [])

  // @font-face never works inside a shadow root, so all registry fonts are
  // loaded once in the main document instead of per shadow-rooted template.
  useEffect(() => {
    injectFontStylesToTarget(document, buildFontFaceCss(fonts))
  }, [])

  const selectedTemplateName = useStudioStore((s) => {
    return s.selectedTemplateName
  })

  const template = getByKey(templates, selectedTemplateName || '')
  const currentTemplateRelease = last(template?.config.releases || [])

  const documentData = useDocumentData()

  const fontCss = buildFontVarsCss(
    fonts,
    documentData.activeSemester?.fontSlots || []
  )

  const cssText = `
    html,
    body {
      margin: 0;
      padding: 0;
    }

    ${template?.css || ''}
    ${DOCUMENT_PREVIEW_STYLES}
    
    #document {
      --document-pages-per-row: 2;
    }
  `

  const PageComponent = template?.component

  return (
    <DocumentView.Root
      document={
        PageComponent ? (
          <ShadowTemplateRoot
            key={currentTemplateRelease?.dir}
            cssText={cssText}
            templateFontCss={fontCss}
          >
            <div id="document">
              <PageComponent {...documentData} />
            </div>
          </ShadowTemplateRoot>
        ) : null
      }
      leftSidebarWidth={0}
    >
      {children}
    </DocumentView.Root>
  )
}

export const DocumentEditor = {
  Content: DocumentView.Content,
  Root,
}
