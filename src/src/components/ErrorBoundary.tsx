import React, { Component, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

const styles = {
    wrapper: {
        display: 'flex',
        flexDirection: 'column' as const,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        fontFamily: 'sans-serif',
        padding: '2rem',
        textAlign: 'center' as const,
        gap: '1rem',
    },
    heading: {
        fontSize: '1.5rem',
        fontWeight: 600,
    },
    subtext: {
        color: '#666',
        maxWidth: '400px',
    },
    buttonRow: {
        display: 'flex',
        gap: '1rem',
    },
    primaryButton: {
        padding: '0.6rem 1.2rem',
        background: '#000',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
    },
    secondaryButton: {
        padding: '0.6rem 1.2rem',
        background: 'transparent',
        color: '#000',
        border: '1px solid #ccc',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
    },
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo) {
        if (import.meta.env.DEV) {
            console.error('ErrorBoundary caught:', error, info);
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={styles.wrapper}>
                    <h1 style={styles.heading}>Something went wrong</h1>
                    <p style={styles.subtext}>
                        An unexpected error occurred. Please refresh the page or go back to home.
                    </p>
                    <div style={styles.buttonRow}>
                        <button onClick={() => window.location.reload()} style={styles.primaryButton}>
                            Refresh page
                        </button>
                        <button onClick={() => { window.location.href = '/'; }} style={styles.secondaryButton}>
                            Go home
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;