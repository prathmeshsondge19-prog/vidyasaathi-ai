import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Something went wrong while syncing your study data. Your local study progress remains safe.';
      if (this.state.errorMessage.includes('Missing or insufficient permissions')) {
        friendlyMessage =
          'Database permission error detected. Please verify you are signed in with a verified Google account.';
      } else if (this.state.errorMessage.includes('Quota exceeded')) {
        friendlyMessage =
          'Daily database quota reached. Please continue offline using local storage or try again tomorrow.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F4F7FA] p-6 text-[#1B365D]">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-50 text-[#F59E0B]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-[#1B365D]">
              Unable to Complete Request
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#142947]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reload VidyaSaathi AI</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
