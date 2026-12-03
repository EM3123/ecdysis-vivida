import { Component } from "react";

// A failed page should fail on its own terms. The site is a set of routes, so a
// crash in one must not blank the others, and the visitor gets a way forward
// instead of a white screen.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Reported to the console for now. A real error sink can be wired here
    // without touching the components that render inside the boundary.
    console.error("Page failed to render", error, info?.componentStack);
    this.props.onError?.(error, info);
  }

  reset() {
    this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-5 bg-bone-100 px-6 text-center font-sans text-ink-800"
      >
        <p className="text-xs tracking-widest text-coral-700 uppercase">
          Something went wrong
        </p>
        <h1 className="font-serif text-3xl font-light text-ink-900">
          This page did not load.
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-ash-600">
          Nothing you entered has been sent anywhere. Try again, or go back to
          the home page.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={this.reset}
            className="border border-ink-800 bg-ink-800 px-4 py-2 text-sm text-bone-50 hover:opacity-90"
          >
            Try again
          </button>
          <a
            href="/"
            className="border border-bone-200 px-4 py-2 text-sm text-ink-800 hover:bg-bone-50"
          >
            Home
          </a>
        </div>
      </div>
    );
  }
}
