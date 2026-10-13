import React, { useEffect, useState } from 'react';
import { RefreshCw, Sparkles, X } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';

export const PWAUpdateToast: React.FC = () => {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [updateSWFn, setUpdateSWFn] = useState<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    try {
      const update = registerSW({
        immediate: true,
        onNeedRefresh() {
          console.info('[SunuPost PWA] Une mise à jour importante de SunuPost est disponible.');
          setNeedRefresh(true);
        },
        onOfflineReady() {
          console.info('[SunuPost PWA] SunuPost est prêt pour un fonctionnement 100% hors-ligne.');
          setOfflineReady(true);
          // Auto-hide offline ready notification after 4 seconds
          setTimeout(() => setOfflineReady(false), 4000);
        },
        onRegisteredSW(swUrl, registration) {
          if (registration) {
            // Check for updates periodically every 15 minutes when app is open
            setInterval(() => {
              registration.update().catch(err => {
                console.warn('[SunuPost PWA] Periodic update check skipped:', err);
              });
            }, 15 * 60 * 1000);

            // Also check for updates when user returns to the app tab/window
            window.addEventListener('focus', () => {
              registration.update().catch(() => {});
            });
          }
        },
        onRegisterError(error) {
          console.warn('[SunuPost PWA] Service Worker registration warning:', error);
        }
      });

      setUpdateSWFn(() => update);
    } catch (err) {
      console.warn('[SunuPost PWA] Service Worker initialization bypassed:', err);
    }
  }, []);

  const handleUpdate = async () => {
    if (updateSWFn) {
      await updateSWFn(true);
    } else {
      window.location.reload();
    }
  };

  if (!needRefresh && !offlineReady) {
    return null;
  }

  return (
    <div 
      id="pwa-update-toast"
      className="fixed bottom-20 sm:bottom-6 right-3 sm:right-6 z-50 max-w-md w-[calc(100vw-1.5rem)] sm:w-auto animate-bounce-subtle"
      role="alert"
      aria-live="assertive"
    >
      {needRefresh ? (
        <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center justify-between gap-3.5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-xs font-black text-emerald-400 uppercase tracking-wider">
                Mise à jour disponible
              </div>
              <div className="text-xs text-slate-200 mt-0.5 font-medium leading-snug">
                Une nouvelle version de SunuPost est prête avec les dernières modifications.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              id="btn-pwa-apply-update"
              onClick={handleUpdate}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-950/40 transition-all cursor-pointer active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Actualiser</span>
            </button>
            <button
              id="btn-pwa-dismiss-update"
              onClick={() => setNeedRefresh(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title="Plus tard"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : offlineReady ? (
        <div className="bg-emerald-950 text-emerald-100 px-4 py-2.5 rounded-xl shadow-lg border border-emerald-700/60 flex items-center gap-2.5 text-xs font-medium">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>SunuPost est installé et prêt pour le mode hors-ligne.</span>
        </div>
      ) : null}
    </div>
  );
};
