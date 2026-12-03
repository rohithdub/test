import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const root = createRoot(document.getElementById('root')!)

void import('./App.tsx')
  .then(({ default: App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
  .catch((error: unknown) => {
    console.error('Unable to start the application:', error)
    root.render(
      <main className="flex min-h-dvh flex-col items-center justify-center bg-[#F3F0E9] px-6 text-center text-[#242321]">
        <h1 className="font-editorial text-3xl">Unable to load this page</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed">
          The app could not start. Please try again later or contact the site owner.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 cursor-pointer bg-[#242321] px-6 py-3 text-sm text-[#FCFBF8]"
        >
          Reload page
        </button>
      </main>,
    )
  })
