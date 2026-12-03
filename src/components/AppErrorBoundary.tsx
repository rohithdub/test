import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F3F0E9] px-6 text-center text-[#242321]">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[#B79B70] uppercase">
            Lumière
          </p>
          <h1 className="font-editorial mt-3 text-4xl font-normal">
            Something went wrong
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#88847D]">
            Please refresh the page to continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-7 cursor-pointer bg-[#242321] px-8 py-3.5 text-xs font-medium tracking-[0.2em] text-[#FCFBF8] uppercase transition-colors hover:bg-[#526FE5]"
          >
            Refresh Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
