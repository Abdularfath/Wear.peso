import React from 'react';

const CHUNK_RELOAD_GUARD_KEY = 'zsw_chunk_reload_attempted';

function isChunkLoadError(error) {
  const msg = String(error?.message || error || '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    error?.name === 'ChunkLoadError'
  );
}

/**
 * Route-level ErrorBoundary preventing blank white screens on runtime errors
 * or stale lazy-loaded bundle chunks after long idle sessions.
 */
class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('RouteErrorBoundary caught rendering error:', error, info);

    if (isChunkLoadError(error) && typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      const alreadyReloaded = sessionStorage.getItem(CHUNK_RELOAD_GUARD_KEY) === 'true';
      if (!alreadyReloaded) {
        sessionStorage.setItem(CHUNK_RELOAD_GUARD_KEY, 'true');
        window.location.reload();
      }
    }
  }

  handleRetry = () => {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(CHUNK_RELOAD_GUARD_KEY);
    }
    this.setState({ hasError: false, error: null });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  handleGoCheckout = () => {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(CHUNK_RELOAD_GUARD_KEY);
    }
    this.setState({ hasError: false, error: null });
    if (typeof window !== 'undefined') {
      window.location.assign('/checkout');
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-center" dir="ltr">
          <div className="max-w-md w-full bg-white border border-[#EAEAEA] rounded-sm p-8 shadow-sm space-y-4">
            <span className="material-symbols-outlined text-4xl text-[#8B5A2B]">refresh</span>
            <h2 className="font-caslon text-2xl text-[#111111]">Session Refresh Required</h2>
            <p className="text-xs text-[#666666] leading-relaxed">
              Your session or page state was interrupted. Reload to restore your bag, wishlist, and checkout progress safely.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="flex-1 py-2.5 px-4 bg-[#111827] hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleGoCheckout}
                className="flex-1 py-2.5 px-4 bg-white border border-gray-300 hover:bg-gray-50 text-[#111827] text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
              >
                Return to Checkout
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default RouteErrorBoundary;
