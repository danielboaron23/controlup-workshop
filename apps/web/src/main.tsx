import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Pulse first: its fonts, tokens and component styles. Then the editable token layer
// (packages/ui-kit/tokens.json, built by `pnpm tokens`). Then the app's own styles.
import '@cu/ui-kit/styles.css'
import '@cu/ui-kit/tokens.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
