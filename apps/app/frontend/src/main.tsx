// import '@fontsource-variable/dm-sans'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import { enableMapSet } from 'immer'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './app.jsx'
import './style.css'

enableMapSet()

// biome-ignore lint/style/noNonNullAssertion: We will ensure this is set correctly in the Router component
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
