import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in PichiPie Store app:', error, errorInfo);
  }

  private handleReset = () => {
    try {
      localStorage.clear();
    } catch {}
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md bg-white border border-[#1A1A1A]/12 rounded-2xl p-8 space-y-6 shadow-sm">
            <div className="w-14 h-14 bg-[#9E2A2B]/10 border border-[#9E2A2B]/20 text-[#9E2A2B] rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
                Something went wrong
              </h2>
              <p className="text-xs text-[#4A4742] leading-relaxed">
                An unexpected error occurred while rendering the storefront. Your cart and local preferences remain intact.
              </p>
            </div>

            {this.state.error && (
              <div className="bg-[#F3EFE8] p-3 rounded-xl border border-[#1A1A1A]/10 text-[11px] font-mono text-[#9E2A2B] text-left overflow-x-auto max-h-32">
                {this.state.error.message}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => window.location.reload()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reload Store</span>
              </button>

              <button
                onClick={this.handleReset}
                className="flex-1 px-4 py-2.5 bg-[#F3EFE8] hover:bg-[#EAE4DA] text-[#1A1A1A] border border-[#1A1A1A]/15 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Reset Cache &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
