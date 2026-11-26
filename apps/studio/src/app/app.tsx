import { Tooltip } from 'radix-ui'
import React, { useState } from 'react'
import { EditorContent } from './features/editor/content.js'
import { EditorProvider } from './features/editor/provider.js'

export const App = () => {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <Tooltip.Provider delayDuration={700}>
      <EditorProvider>
        <EditorContent />
      </EditorProvider>
    </Tooltip.Provider>
  )
}
