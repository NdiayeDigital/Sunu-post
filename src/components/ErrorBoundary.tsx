import React, { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null
  };

  constructor(props: Props) {
    super(props);
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[SunuPost ErrorBoundary caught an error]:', error, errorInfo);

    // If it's a dynamic module import failure (e.g. stale chunk from previous build)
    const errorStr = (error?.message || '').toLowerCase();
    const isChunkFailure = errorStr.includes('dynamically imported module') ||
      errorStr.includes('loading chunk') ||
      errorStr.includes('loading css chunk') ||
      errorStr.includes('failed to fetch');

    if (isChunkFailure && typeof window !== 'undefined') {
      const reloadKey = 'sunupost_auto_reload_chunk';
      const lastReload = sessionStorage.getItem(reloadKey);
      if (!lastReload) {
        sessionStorage.setItem(reloadKey, 'true');
        // Clear caches and reload immediately
        if ('caches' in window) {
          caches.keys().then(keys => keys.forEach(k => caches.delete(k)));
        }
        window.location.reload();
      }
    }
  }

  private handleHardRefresh = () => {
    try {
      if (typeof window !== 'undefined') {
        if ('caches' in window) {
          caches.keys().then(keys => keys.forEach(k => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistrations().then(regs => {
            regs.forEach(r => r.unregister());
          });
        }
        sessionStorage.clear();
        window.location.href = window.location.origin + window.location.pathname + '?v=' + Date.now();
      }
    } catch {
      window.location.reload();
    }
  };

  private handleFullReset = () => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('sunupost_user_session');
        localStorage.removeItem('sunupost_session_user');
        localStorage.removeItem('sunupost_session_active');
        localStorage.removeItem('sunupost_session_view_mode');
        this.handleHardRefresh();
      }
    } catch {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4 selection:bg-emerald-500">
          <div className="max-w-md w-full bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl backdrop-blur-md">
            <div className="w-16 h-16 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-3xl">
              🇸🇳
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Mise à jour de SunuPost
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Une nouvelle version de l'application a été déployée. Pour charger les dernières améliorations, veuillez actualiser la page.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleHardRefresh}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-lg transition-all cursor-pointer"
              >
                Actualiser SunuPost maintenant
              </button>

              <button
                type="button"
                onClick={this.handleFullReset}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-semibold transition cursor-pointer"
              >
                Réinitialiser le cache & revenir à l'accueil
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              Assistance commerçants WhatsApp : +221 77 606 45 96
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
