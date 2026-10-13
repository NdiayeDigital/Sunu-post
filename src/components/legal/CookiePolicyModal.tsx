import React from 'react';
import { X, Cookie, ShieldCheck, Check, AlertCircle, Info, Database, Lock } from 'lucide-react';
import { LogoSP } from '../LogoSP';

interface CookiePolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings?: () => void;
}

export const CookiePolicyModal: React.FC<CookiePolicyModalProps> = ({
  isOpen,
  onClose,
  onOpenSettings
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-policy-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800">
              <Cookie className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="cookie-policy-title" className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Politique des Cookies & Stockage Local
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                  CDP Sénégal
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Transparence sur les traceurs et données stockées sur votre appareil
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
            aria-label="Fermer la politique des cookies"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-xs sm:text-sm text-emerald-900">
                Pourquoi avons-nous besoin de votre consentement ?
              </h3>
              <p className="text-xs text-emerald-900/90 mt-0.5 leading-relaxed">
                Conformément à la <strong>Loi sénégalaise n° 2008-12</strong> et aux recommandations de la <strong>CDP (Commission de Protection des Données Personnelles)</strong>, tout site web ou application doit vous informer clairement et recueillir votre accord avant d'utiliser des traceurs non strictement nécessaires à la fourniture du service.
              </p>
            </div>
          </div>

          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-700" />
              <span>1. Qu'est-ce qu'un cookie ou le stockage local ?</span>
            </h3>
            <p>
              Un cookie est un petit fichier texte temporaire déposé sur votre navigateur. Sur SunuPost, nous privilégions le <strong>Stockage Local Sécurisé (Local Storage)</strong>, qui permet de faire fonctionner l'application en mode hors-ligne (PWA) lorsque votre connexion internet est instable au Sénégal, sans envoyer de données inutiles sur le réseau.
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-700" />
              <span>2. Les 3 catégories de traceurs utilisés sur SunuPost</span>
            </h3>

            {/* Catégorie 1 */}
            <div className="p-3.5 rounded-2xl border border-emerald-300 bg-emerald-50/50 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-emerald-950 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-700" />
                  Cookies & Stockage Strictement Nécessaires (Obligatoires)
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-700 text-white">
                  Toujours Actifs
                </span>
              </div>
              <p className="text-xs text-slate-700">
                Indispensables pour maintenir votre session ouverte, sécuriser les transactions SASPay, protéger contre les attaques informatiques et mémoriser l'état hors-ligne de vos publications. Ils ne peuvent être désactivés sans empêcher l'application de fonctionner.
              </p>
              <div className="text-[11px] text-slate-600 font-mono bg-white p-2 rounded-lg border border-emerald-200">
                sunupost_session_token, sunupost_user_session, csrf_protection
              </div>
            </div>

            {/* Catégorie 2 */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Cookies de Préférences & Personnalisation (Recommandés)
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-slate-200 text-slate-800">
                  Optionnel
                </span>
              </div>
              <p className="text-xs text-slate-700">
                Permettent de retenir votre quartier (ex: Dakar Plateau, Almadies, Thiès), votre secteur d'activité, votre langue préférée (Français ou Wolof) et l'activation des rappels hebdomadaires.
              </p>
            </div>

            {/* Catégorie 3 */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Mesure de Performance & Qualité (Anonymisée)
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-slate-200 text-slate-800">
                  Optionnel
                </span>
              </div>
              <p className="text-xs text-slate-700">
                Nous aide à savoir quels templates de textes fonctionnent le mieux auprès des commerçants pour améliorer la pertinence de l'assistant IA. <em>Ces mesures sont 100% internes et ne sont jamais transmises à des régies publicitaires.</em>
              </p>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-emerald-700" />
              <span>3. Absence totale de traceurs publicitaires tiers</span>
            </h3>
            <p className="text-xs text-slate-700">
              SunuPost <strong>n'intègre aucun pixel publicitaire invasif</strong> (aucun pixel Facebook de reciblage externe, aucun tracker TikTok commercial tiers, aucun tracker Google Ads). Votre vie privée et celle de vos clients restent strictement protégées.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-700" />
              <span>4. Comment modifier votre choix ou supprimer les cookies ?</span>
            </h3>
            <p className="text-xs text-slate-700">
              Vous pouvez à tout moment retirer ou modifier votre consentement en cliquant sur le lien « Gérer mes cookies » situé dans le pied de page de l'application, ou en vidant le cache de votre navigateur.
            </p>
          </section>
        </div>

        {/* Footer */}
        <footer className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <p className="text-[11px] text-slate-600">
            Réf : POL-COOK-SN-2026
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
          >
            Fermer
          </button>
        </footer>
      </div>
    </div>
  );
};
