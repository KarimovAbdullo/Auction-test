import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AppProviders } from './app/providers/AppProviders.component'
import { App } from './app/App.component'

async function enableMocking() {
  const shouldEnableMocking = import.meta.env.DEV || import.meta.env.VITE_USE_MOCK_API === 'true'
  if (!shouldEnableMocking) {
    return
  }
  const { worker } = await import('./mocks/browser')
  await worker.start()
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProviders>
        <App />
      </AppProviders>
    </StrictMode>,
  )
})
