import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-surface-container border border-outline rounded-sm p-8 flex flex-col gap-4">
            <span className="font-body text-xs font-semibold tracking-[1px] text-error uppercase">
              Application Notice
            </span>
            <h1 className="font-display text-3xl uppercase">Something Went Wrong</h1>
            <p className="font-body text-sm text-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="self-start bg-primary text-on-primary px-5 py-2.5 rounded-sm font-body text-xs font-semibold tracking-[1px] uppercase cursor-pointer hover:bg-secondary"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
