import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, Check, X, Settings2, ArrowRight } from 'lucide-react';

export interface CookiePreferences {
  essential: boolean; // Always true
  preferences: boolean;
  analytics: boolean;
  consentedAt: string;
}

interface CookieConsentBannerProps {
  onOpenCookiePolicy: () => void;
  onOpenPrivacyPolicy?: () => void;
}

const STORAGE_KEY = 'sunupost_cookie_consent_v1';

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({ onOpenCookiePolicy }) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [preferences, setPreferences] = useState({
    preferences: true,
    analytics: true
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        // Delay slightly for smooth page entry
        const timer = setTimeout(() => setIsVisible(true), 800);
        return () => clearTimeout(timer);
      }
    } catch {
      // Fallback
    }
  }, []);

  const saveConsent = (prefs: { preferences: boolean; analytics: boolean }) => {
    const consentData: CookiePreferences = {
      essential: true,
      preferences: prefs.preferences,
      analytics: prefs.analytics,
      consentedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(consentData));
    } catch {
      // ignore
    }
    setIsVisible(false);
    setShowCustomModal(false);
  };

  const handleAcceptAll = () => {
    saveConsent({ preferences: true, analytics: true });
  };

  const handleRefuseNonEssential = () => {
    saveConsent({ preferences: false, analytics: false });
  };

  const handleSaveCustom = () => {
    saveConsent(preferences);
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Floating Bottom Banner */}
      <aside
        role="region"
        aria-label="Consentement aux cookies et stockage de données"
        className="fixed bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 max-w-4xl mx-auto z-40 bg-white/95 backdrop-blur-md border border-slate-300/80 rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-5 animate-in slide-in-from-bottom duration-300"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 shrink-0 mt-0.5">
              <Cookie className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  Respect de votre vie privée & Conformité CDP Sénégal
                </h3>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                  Loi 2008-12
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed max-w-2xl">
                SunuPost utilise des cookies essentiels pour assurer le bon fonctionnement de votre session et de votre compte commerçant. Nous n'utilisons aucun traceur publicitaire tiers. Vous pouvez personnaliser vos choix ou tout accepter.
              </p>
              <div className="flex items-center gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={onOpenCookiePolicy}
                  className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
                >
                  Lire notre politique des cookies
                </button>
                <span className="text-slate-400">•</span>
                <button
                  type="button"
                  onClick={() => setShowCustomModal(true)}
                  className="text-xs font-bold text-slate-700 hover:text-slate-950 underline flex items-center gap-1 cursor-pointer"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>Personnaliser</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto shrink-0 pt-2 lg:pt-0">
            <button
              type="button"
              onClick={handleRefuseNonEssential}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs transition cursor-pointer text-center"
            >
              Refuser non-essentiels
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs transition cursor-pointer shadow-sm text-center"
            >
              Tout accepter
            </button>
          </div>
        </div>
      </aside>

      {/* Modal Personnalisation */}
      {showCustomModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-custom-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in"
        >
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <Settings2 className="w-5 h-5 text-emerald-700" />
                <h3 id="cookie-custom-title" className="text-base font-black text-slate-900">
                  Préférences de Confidentialité
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
                aria-label="Fermer la personnalisation des cookies"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700">
              {/* Option 1 : Essentiel */}
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">Traceurs Strictement Essentiels</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Authentification sécurisée, protection anti-fraude, sessions commerçants et maintien du panier.
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-700 text-white shrink-0">
                  Obligatoire
                </span>
              </div>

              {/* Option 2 : Préférences */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">Préférences & Personnalisation</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Mémorisation de votre quartier (Dakar, Thiès, etc.), langue wolof/français et paramètres favoris.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                  <input
                    type="checkbox"
                    checked={preferences.preferences}
                    onChange={e => setPreferences(p => ({ ...p, preferences: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Option 3 : Analyse interne */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">Mesure Interne de Performance</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Statistiques anonymes sur les publications les plus populaires pour améliorer nos suggestions.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                  <input
                    type="checkbox"
                    checked={preferences.analytics}
                    onChange={e => setPreferences(p => ({ ...p, analytics: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSaveCustom}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs transition cursor-pointer shadow-sm"
              >
                Enregistrer mes choix
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
