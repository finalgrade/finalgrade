/**
 * Injects the given CSS string into a <style> element within the specified target (Document or ShadowRoot).
 */
export const injectFontStylesToTarget = (
  target: Document | ShadowRoot,
  css: string
) => {
  const selector = 'style[data-fonts]'
  let styleEl = target.querySelector(selector) as HTMLStyleElement | null

  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.setAttribute('data-fonts', 'true')

    if (target instanceof Document) {
      target.head.appendChild(styleEl)
    } else {
      target.appendChild(styleEl)
    }
  }

  styleEl.textContent = css
}
