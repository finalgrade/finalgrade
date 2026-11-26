import * as csstree from 'css-tree'
import {
  type PropsWithChildren,
  useCallback,
  useLayoutEffect,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { injectFontStylesToTarget } from './inject-font-styles-to-target.js'

// Rewrites CSS selectors so that `html`, `body`, and `:root` match the shadow
// host instead of the real document root — the only way to make base styles
// (font-size, custom properties, …) work correctly inside a Shadow DOM.
const rewriteSelectorsForShadowDom = (css: string): string => {
  const ast = csstree.parse(css, { parseAtrulePrelude: false })

  csstree.walk(ast, (node) => {
    if (node.type === 'PseudoClassSelector' && node.name === 'root') {
      node.name = 'host'
      return
    }

    if (
      node.type === 'TypeSelector' &&
      (node.name === 'html' || node.name === 'body')
    ) {
      // @ts-expect-error — mutating the node type in-place is the css-tree way
      node.type = 'PseudoClassSelector'
      node.name = 'host'
      // @ts-expect-error — TypeSelector has no children; PseudoClassSelector does
      node.children = null
    }
  })

  return csstree.generate(ast)
}

interface ShadowTemplateRootProps extends PropsWithChildren {
  cssText?: string
  hostClassName?: string
  templateFontCss?: string
}

export function ShadowTemplateRoot({
  cssText,
  hostClassName,
  templateFontCss,
  children,
}: ShadowTemplateRootProps) {
  const [hostElement, setHostElement] = useState<HTMLDivElement | null>(null)
  const [mountNode, setMountNode] = useState<HTMLDivElement | null>(null)
  const [shadowRoot, setShadowRoot] = useState<ShadowRoot | null>(null)

  const handleHostRef = useCallback((host: HTMLDivElement | null) => {
    if (!host) {
      setShadowRoot(null)
      setMountNode(null)
      return
    }

    const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' })

    let appEl = root.querySelector(
      'div[data-template-app]'
    ) as HTMLDivElement | null

    if (!appEl) {
      appEl = document.createElement('div')
      appEl.setAttribute('data-template-app', 'true')
      appEl.style.height = '100%'
      root.appendChild(appEl)
    }

    setHostElement(host)
    setShadowRoot(root)
    setMountNode(appEl)
  }, [])

  useLayoutEffect(() => {
    if (!hostElement || !shadowRoot) {
      return
    }

    let styleEl = shadowRoot.querySelector(
      'style[data-template-style]'
    ) as HTMLStyleElement | null

    if (!styleEl) {
      styleEl = document.createElement('style')
      styleEl.setAttribute('data-template-style', 'true')
      shadowRoot.appendChild(styleEl)
    }

    styleEl.textContent = rewriteSelectorsForShadowDom(cssText ?? '')
    injectFontStylesToTarget(
      shadowRoot,
      rewriteSelectorsForShadowDom(templateFontCss ?? '')
    )
  }, [cssText, hostElement, templateFontCss, shadowRoot])

  return (
    <div
      ref={handleHostRef}
      className={hostClassName}
      style={{
        height: '100%',
        width: '100%',
      }}
    >
      {shadowRoot && mountNode ? createPortal(children, mountNode) : null}
    </div>
  )
}
