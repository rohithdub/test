import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class AdminErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F3F0E9] px-6 text-center text-[#242321]">
          <p className="text-xs font-medium tracking-[0.22em] text-[#B79B70] uppercase">
            Administration
          </p>
          <h1 className="font-editorial mt-3 text-3xl">Unable to load admin view</h1>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 cursor-pointer bg-[#242321] px-6 py-3 text-xs font-medium tracking-[0.18em] text-[#FCFBF8] uppercase hover:bg-[#526FE5]"
          >
            Reload Page
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
