import type { Font } from '@repo/api/library/entites/font/font.js'
import { PAPER_SIZES } from '@repo/api/library/entites/templates/paper-sizes.js'
import { DocumentView } from '@repo/document-view'
import {
  buildFontFaceCss,
  buildFontVarsCss,
  FONT_REGISTRY,
} from '@repo/template-fonts'
import { getByKey } from '@repo/utils'
import { type FC, useEffect, useReducer } from 'react'
import { useDocumentData } from '../store/hooks.js'
import { useStudioStore } from '../store/store.js'
import { subscribeToTemplates, templates, templatesCss } from '../templates.js'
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

  const documentData = useDocumentData()

  const fontCss = buildFontVarsCss(
    fonts,
    documentData.activeSemester?.fontSlots || []
  )

  return (
    <DocumentView.Root
      pages={
        template?.pages.map((p) => {
          const PageComponent = p.component

          const cssText = `
          html,
          body {
            margin: 0;
            padding: 0;
          }

          ${templatesCss}
        `

          return {
            component: (
              <ShadowTemplateRoot cssText={cssText} templateFontCss={fontCss}>
                <PageComponent {...(documentData as any)} />
              </ShadowTemplateRoot>
            ),
            id: `${template.config.dir}/${p.path}`,
          }
        }) || []
      }
      pagesPerRow={2}
      leftSidebarWidth={0}
      pageSizeMm={PAPER_SIZES.A4}
    >
      {children}
    </DocumentView.Root>
  )
}

export const DocumentEditor = {
  Content: DocumentView.Content,
  Root,
}
