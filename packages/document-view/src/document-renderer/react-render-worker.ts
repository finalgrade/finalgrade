import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const importModule = async (code): Promise<React.FunctionComponent | null> => {
  try {
    const blob = new Blob([code], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    const importedModule = await import(/* @vite-ignore */ url).then(
      (mod) => mod.default || mod
    )
    URL.revokeObjectURL(url)
    return importedModule
  } catch (error) {
    console.error('Error importing module from string:', error)
    return null
  }
}

// Make React globally available for imported modules
self.React = React

self.onmessage = async (e) => {
  const { code, props, requestId } = e.data
  try {
    const Comp = await importModule(code)
    if (!Comp) {
      throw new Error('Failed to load component from code.')
    }
    const html = renderToStaticMarkup(React.createElement(Comp, props))

    postMessage({ html, ok: true, requestId })
  } catch (err) {
    postMessage({ error: String(err), ok: false, requestId })
  }
}
