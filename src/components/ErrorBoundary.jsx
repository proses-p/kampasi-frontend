import { Component } from 'react'

export class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Kampasi encountered a rendering error.', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="grid min-h-screen place-items-center bg-offwhite px-6" role="alert">
        <section className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald">Kampasi</p>
          <h1 className="mt-3 text-2xl font-bold text-navy">We couldn’t load this page.</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Something unexpected happened. Reload the page to try again.
          </p>
          <button
            type="button"
            className="mt-6 rounded-xl bg-emerald px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </section>
      </main>
    )
  }
}
