import React, { useState } from 'react';
import { Download, Share, Smartphone, X, CheckCircle } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LogoSP } from './LogoSP';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // If already running as installed standalone app or dismissed
  if (isInstalled || dismissed) {
    return null;
  }

  // Android / Chrome / Edge flow
  if (isInstallable) {
    return (
      <div className="bg-linear-to-r from-emerald-800 via-teal-900 to-emerald-950 text-white border-b border-emerald-700/60 py-2.5 px-3 sm:px-6 shadow-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/30 shrink-0">
              <Smartphone className="w-4 h-4 text-emerald-300" />
            </div>
            <div className="truncate">
              <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                Installer SunuPost sur votre écran d'accueil
              </div>
              <div className="text-[10px] sm:text-[11px] text-emerald-200/90 hidden sm:block">
                Accès instantané 1-clic et mode hors-ligne sans passer par le Play Store
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={install}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Installer l'App</span>
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="p-1.5 rounded-lg text-emerald-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              title="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <div className="bg-linear-to-r from-slate-900 to-emerald-950 text-white border-b border-slate-700 py-2 px-3 sm:px-6 shadow-md">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/30 shrink-0">
                <Smartphone className="w-4 h-4 text-emerald-300" />
              </div>
              <div className="truncate">
                <div className="text-xs font-bold leading-tight truncate">
                  Ajouter SunuPost à l'écran d'accueil iPhone / iPad
                </div>
                <div className="text-[10px] text-slate-300">
                  Application fluide & notifications quotidiennes
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowIOSGuide(true)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition cursor-pointer"
              >
                <Share className="w-3.5 h-3.5" />
                <span>Guide iPhone</span>
              </button>
              <button
                onClick={() => setDismissed(true)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 text-slate-900 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LogoSP size="sm" />
                  <h3 className="text-base font-bold text-slate-900">Installer sur iPhone</h3>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    Appuyez sur le bouton <strong>Partager</strong> <Share className="w-3.5 h-3.5 inline mx-1 text-emerald-600" /> dans la barre Safari au bas de l'écran.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    Faites défiler vers le bas et sélectionnez <strong>Sur l'écran d'accueil</strong> <span className="font-semibold">(Add to Home Screen)</span>.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    Touchez <strong>Ajouter</strong> en haut à droite. L'icône SunuPost apparaîtra comme une application native.
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer"
              >
                J'ai compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
