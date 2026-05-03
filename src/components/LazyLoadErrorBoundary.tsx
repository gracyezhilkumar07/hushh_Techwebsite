import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  isChunkError: boolean;
}

/**
 * Catches chunk-load failures from React.lazy dynamic imports.
 *
 * When a lazy chunk fails (network timeout, stale deploy, CDN blip),
 * React unmounts the tree. This catches that, auto-retries once for
 * transient failures, then shows a reload prompt if it still fails.
 */
class LazyLoadErrorBoundary extends Component<Props, State> {
  private retried = false;

  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, isChunkError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    const isChunkError =
      /loading chunk|failed to fetch dynamically imported module/i.test(
        error.message
      );
    return { hasError: true, isChunkError };
  }

  componentDidCatch(error: Error) {
    // Auto-retry once for chunk errors — most are transient network blips.
    // If we already retried and it still failed, show the error UI.
    const isChunkError =
      /loading chunk|failed to fetch dynamically imported module/i.test(
        error.message
      );

    if (isChunkError && !this.retried) {
      this.retried = true;
      this.setState({ hasError: false, isChunkError: false });
      return;
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    // Inline styles only — if CSS chunks also failed, this still renders.
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          padding: '2rem',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
          textAlign: 'center',
        }}
      >
        {/* Icon */}
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: '#F2F2F7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              stroke="#8E8E93"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: '#1D1D1F',
            margin: '0 0 8px 0',
          }}
        >
          {this.state.isChunkError
            ? 'Page failed to load'
            : 'Something went wrong'}
        </h2>

        <p
          style={{
            fontSize: 15,
            color: '#86868B',
            margin: '0 0 24px 0',
            maxWidth: 360,
            lineHeight: 1.5,
          }}
        >
          {this.state.isChunkError
            ? 'This usually happens after an update. A quick reload will fix it.'
            : 'An unexpected error occurred. Try reloading the page.'}
        </p>

        <button
          onClick={this.handleReload}
          style={{
            background: '#007AFF',
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            padding: '12px 32px',
            fontSize: 17,
            fontWeight: 600,
            cursor: 'pointer',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          Reload Page
        </button>
      </div>
    );
  }
}

export default LazyLoadErrorBoundary;
