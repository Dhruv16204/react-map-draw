import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './App.css'

const container = document.getElementById('root')!
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

const hasPrerenderedHtml =
  container.innerHTML.trim().length > 0 && !container.innerHTML.trim().startsWith('<!--app-html-->')

if (hasPrerenderedHtml) {
  ReactDOM.hydrateRoot(container, app)
} else {
  ReactDOM.createRoot(container).render(app)
}
