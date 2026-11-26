import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './app.js'
import './style.gen.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
