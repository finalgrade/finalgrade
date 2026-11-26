export const fixRadixAutoFocus = (
  e: Event,
  focusContainer?: HTMLElement | null
) => {
  e.preventDefault()
  // focus the container itself so keyboard navigation works,
  // but the close button doesn't trigger its tooltip

  if (focusContainer) {
    focusContainer.focus()
    return
  }

  ;(e.currentTarget as HTMLElement).focus()
}
