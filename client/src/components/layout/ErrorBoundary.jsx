import { Component } from 'react';
import { TriangleAlert } from 'lucide-react';

// Last line of defence: a rendering bug shows a friendly page instead of a blank screen
export default class ErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error('UI crash:', error, info.componentStack); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="grid min-h-screen place-items-center bg-paper px-6 text-center">
        <div className="max-w-md">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50"><TriangleAlert className="h-7 w-7 text-amber-500" /></span>
          <h1 className="mt-5 text-2xl font-semibold">Something went wrong on this page</h1>
          <p className="mt-2 text-muted">Reloading usually fixes it. Your listings and wishlist are saved on the server.</p>
          <div className="mt-7 flex justify-center gap-3">
            <button onClick={() => window.location.reload()} className="h-11 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white hover:bg-brand-800">Reload page</button>
            <button onClick={() => window.location.assign('/')} className="h-11 rounded-xl border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-800 hover:bg-ink-50">Back to marketplace</button>
          </div>
        </div>
      </div>
    );
  }
}
