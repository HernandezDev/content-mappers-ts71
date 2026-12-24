import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// La API se simula con MSW en todos los entornos (ver src/mocks)
const { worker } = await import('./mocks/browser')
await worker.start({ onUnhandledFrame: 'bypass' })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
