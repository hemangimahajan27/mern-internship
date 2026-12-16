import { Component } from "react";

// Catches exceptions thrown while rendering, so a bug in one page shows a message instead of a blank screen.
// `resetKey` (the current URL) clears the error when the user navigates elsewhere.
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error("React render error:", error, info && info.componentStack); }
  componentDidUpdate(prev) { if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null }); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section className="state error" role="alert">
        <h2>Something went wrong</h2>
        <p>This page hit an unexpected problem. Your data is safe. Try reloading, or go back to the home page.</p>
        <div className="row center">
          <button className="btn" onClick={() => window.location.reload()}>Reload page</button>
          <a className="btn btn-outline" href="/">Go to home</a>
        </div>
      </section>
    );
  }
}
