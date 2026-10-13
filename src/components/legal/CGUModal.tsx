import React from 'react';
import { X, ShieldCheck, FileText, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import { LogoSP } from '../LogoSP';

interface CGUModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CGUModal: React.FC<CGUModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <LogoSP size="md" variant="color" />
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                Conditions Générales d'Utilisation (CGU)
              </h2>
              <p className="text-xs text-slate-500">
                Plateforme SunuPost Sénégal • Version applicable 2026
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-700 leading-relaxed">
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-xs">Engagement de confiance SunuPost</p>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                SunuPost est un service d'assistance éditoriale conçu pour aider les commerçants du Sénégal à promouvoir leurs activités sur WhatsApp, Instagram, Facebook et TikTok.
              </p>
            </div>
          </div>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <span>Article 1 : Objet du service</span>
            </h3>
            <p>
              SunuPost fournit aux commerçants inscrits des suggestions de textes commerciaux hebdomadaires, des accroches de vente, des arguments en français et en wolof adapté, ainsi que des calendriers pour les temps forts commerciaux au Sénégal (Tabaski, Korité, fins de mois, Magal).
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <span>Article 2 : Période d'essai gratuit de 7 jours</span>
            </h3>
            <p>
              Chaque nouvel utilisateur bénéficie à son inscription d'un essai gratuit de 7 jours consécutifs, sans obligation de renseigner une carte bancaire. Durant cette période, l'utilisateur a accès aux fonctionnalités de test. À l'issue des 7 jours, l'accès requiert la souscription à l'une des formules payantes (Pack Hebdo, Pack Mensuel Pro ou Pack Annuel VIP).
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <span>Article 3 : Modalités de paiement (Wave Mobile Money)</span>
            </h3>
            <p>
              Les paiements s'effectuent en Francs CFA (XOF) exclusivement via le réseau officiel Wave. Tout paiement via le lien officiel Wave fait l'objet d'une validation immédiate pour activer l'abonnement du commerçant. SunuPost ne prélève aucune commission sur les ventes directes générées par les commerçants.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <span>Article 4 : Responsabilité éditoriale &amp; Loyauté commerciale</span>
            </h3>
            <p>
              Le commerçant demeure l'unique responsable du contenu final qu'il choisit de publier sur ses réseaux sociaux, de la réalité de ses stocks, des prix affichés et du service de livraison promis à sa clientèle. L'utilisation du service pour la vente de produits illicites ou contrefaits est strictement proscrite.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <span>Article 5 : Protection des données personnelles</span>
            </h3>
            <p>
              Les données recueillies lors de l'inscription (nom commercial, numéro WhatsApp, quartier, secteur d'activité) sont strictement réservées à la personnalisation du service et ne sont ni cédées ni commercialisées à des tiers.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <span>Article 6 : Résiliation &amp; Suspension</span>
            </h3>
            <p>
              L'utilisateur peut cesser l'utilisation de son compte à tout moment. Les abonnements étant sans engagement de durée, ils ne sont pas reconduits tacitement sans l'accord et le paiement effectif de l'utilisateur.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Document contractuel opposable • SunuPost Sénégal</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
