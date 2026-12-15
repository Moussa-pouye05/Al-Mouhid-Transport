import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Une erreur technique est survenue lors du chargement des données.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = parsed.error.includes('Missing or insufficient permissions')
            ? "Accès refusé : vous ne disposez pas des droits administrateur nécessaires pour cette opération."
            : parsed.error;
        }
      } catch {
        friendly = this.state.message;
      }

      return (
        <div className="min-h-screen bg-light-surface-container-low flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-lg bg-light-surface border border-light-outline-variant p-8 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-3 text-light-error">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="font-headline text-2xl text-light-on-surface">
                Interruption du service
              </h2>
            </div>
            <p className="font-body text-base text-light-on-surface-variant">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-fit inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand-navy text-brand-white font-label text-sm font-semibold hover:bg-light-primary-container transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Recharger la page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
