import React, { useEffect, useState } from 'react';
import { WifiOff, Wifi, HardDrive, CheckCircle2 } from 'lucide-react';
import { offlineStorage, StorageMetrics } from '../utils/offlineStorage';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [showReconnected, setShowReconnected] = useState(false);
  const [metrics, setMetrics] = useState<StorageMetrics | null>(null);

  const updateMetrics = () => {
    try {
      setMetrics(offlineStorage.getMetrics());
    } catch {
      // Ignored
    }
  };

  useEffect(() => {
    updateMetrics();

    const handleOnline = () => {
      setIsOnline(true);
      setShowReconnected(true);
      updateMetrics();
      setTimeout(() => setShowReconnected(false), 4500);
    };

    const handleOffline = () => {
      setIsOnline(false);
      updateMetrics();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showReconnected) return null;

  if (showReconnected) {
    return (
      <div className="fixed bottom-16 sm:bottom-6 left-4 z-50 flex items-center gap-2.5 rounded-2xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xl border border-emerald-500 animate-in fade-in slide-in-from-bottom-3 duration-200">
        <Wifi className="w-4 h-4 text-emerald-200" />
        <div>
          <div className="font-bold">Connexion rétablie</div>
          <div className="text-[11px] text-emerald-100 font-normal">Synchronisation automatique effectuée avec succès.</div>
        </div>
      </div>
    );
  }

  const cachedCount = (metrics?.assignmentsCount || 0) + (metrics?.customTextsCount || 0);

  return (
    <div className="fixed bottom-16 sm:bottom-6 left-4 right-4 sm:right-auto sm:max-w-md z-50 flex items-center justify-between gap-3 rounded-2xl bg-slate-900/95 backdrop-blur-md px-4 py-3 text-xs font-semibold text-white shadow-2xl border border-amber-500/40 animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
          <WifiOff className="w-4 h-4 animate-pulse" />
        </div>
        <div>
          <div className="leading-tight font-bold text-amber-300">Mode Hors-Ligne Actif</div>
          <div className="text-[11px] text-slate-300 font-normal mt-0.5">
            {cachedCount > 0 ? (
              <span><strong>{cachedCount}</strong> textes & idées accessibles sans 4G</span>
            ) : (
              <span>Vos textes enregistrés restent consultables.</span>
            )}
          </div>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-[10px] text-slate-300 font-mono">
        <HardDrive className="w-3 h-3 text-emerald-400" />
        <span>Cache OK</span>
      </div>
    </div>
  );
};
