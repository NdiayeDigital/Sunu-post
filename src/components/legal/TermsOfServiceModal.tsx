import React from 'react';
import { X, ShieldCheck, FileText, CheckCircle2, Lock, ArrowRight, AlertTriangle, Scale, CreditCard } from 'lucide-react';
import { LogoSP } from '../LogoSP';

interface TermsOfServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPrivacy?: () => void;
  onOpenRefund?: () => void;
}

export const TermsOfServiceModal: React.FC<TermsOfServiceModalProps> = ({
  isOpen,
  onClose,
  onOpenPrivacy,
  onOpenRefund
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tos-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <LogoSP size="md" variant="color" />
            <div>
              <div className="flex items-center gap-2">
                <h2 id="tos-modal-title" className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Conditions Générales d'Utilisation & de Vente (CGU / CGV)
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                  Loi 2008-08 Sénégal
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Réglementation du commerce électronique et des transactions numériques en République du Sénégal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
            aria-label="Fermer les conditions d'utilisation"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {/* Note de préambule juridique */}
          <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-slate-900 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
              <Scale className="w-4 h-4 text-emerald-700" />
              <span>Cadre Légal & Préambule</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Les présentes Conditions Générales régissent l'accès et l'utilisation de la plateforme SunuPost (accessible en ligne et via Progressive Web App), éditée à Dakar, Sénégal. Elles sont établies en conformité avec la <strong>Loi sénégalaise n° 2008-08 du 25 janvier 2008 sur les transactions électroniques</strong> et le Code des Obligations Civiles et Commerciales (COCC).
            </p>
          </div>

          {/* Article 1 : Objet du Service */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>Article 1 : Objet du Service</span>
            </h3>
            <p>
              SunuPost est une plateforme logicielle professionnelle d'assistance éditoriale et commerciale destinée aux commerçants, artisans, prestataires et entrepreneurs opérant au Sénégal et dans la sous-région. Elle fournit :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
              <li>Des idées et modèles de publications hebdomadaires personnalisés par secteur d'activité (mode, beauté, restauration, tech, etc.).</li>
              <li>Des accroches et arguments de vente adaptés au marché sénégalais (en français et en wolof usuel).</li>
              <li>Des scripts de closing et de relance WhatsApp pour convertir les prospects en clients acheteurs.</li>
              <li>Des formats prêts à poster pour les statuts WhatsApp, Instagram, Facebook et TikTok.</li>
            </ul>
          </section>

          {/* Article 2 : Création de Compte & Accès */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Article 2 : Création de Compte & Authentification</span>
            </h3>
            <p>
              L'accès au service nécessite la création d'un compte commerçant. L'utilisateur garantit l'exactitude des informations fournies (notamment le numéro de téléphone servant d'identifiant principal et d'authentification). L'utilisateur est seul gardien de la confidentialité de ses identifiants et s'engage à notifier sans délai toute utilisation non autorisée de son compte.
            </p>
          </section>

          {/* Article 3 : Formules d'Abonnement & Tarification */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-700" />
              <span>Article 3 : Offres, Tarifs & Période d'Essai</span>
            </h3>
            <p>
              Les tarifs applicables sont exprimés en <strong>Francs CFA (XOF)</strong> nets de taxes :
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div className="font-bold text-xs text-slate-900">Essai Découverte</div>
                <div className="text-base font-black text-slate-800 mt-0.5">0 FCFA</div>
                <p className="text-[11px] text-slate-600 mt-1">7 jours d'accès complet sans engagement, sans carte bancaire requise.</p>
              </div>
              <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50/50">
                <div className="font-bold text-xs text-emerald-900">Pack Mensuel Pro</div>
                <div className="text-base font-black text-emerald-900 mt-0.5">4 900 FCFA <span className="text-[10px] font-normal">/ mois</span></div>
                <p className="text-[11px] text-slate-600 mt-1">7 publications par semaine, accroches bilingues, assistance WhatsApp.</p>
              </div>
              <div className="p-3 rounded-xl border border-amber-300 bg-amber-50/50">
                <div className="font-bold text-xs text-amber-900">Pack Annuel VIP</div>
                <div className="text-base font-black text-amber-900 mt-0.5">39 900 FCFA <span className="text-[10px] font-normal">/ an</span></div>
                <p className="text-[11px] text-slate-600 mt-1">14 publications/semaine, support prioritaire, économie de 18 900 FCFA.</p>
              </div>
            </div>
          </section>

          {/* Article 4 : Modalités de Paiement & Passerelle Sécurisée */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-700" />
              <span>Article 4 : Modalités de Règlement (SASPay & Mobile Money)</span>
            </h3>
            <p>
              Les règlements s'opèrent via la passerelle agréée <strong>SASPay</strong> supportant les moyens de paiement locaux au Sénégal : <strong>Wave Sénégal</strong>, <strong>Orange Money</strong>, <strong>Free Money</strong> et <strong>Cartes Bancaires</strong>. 
            </p>
            <p>
              Conformément à nos protocoles de sécurité financière, les souscriptions font l'objet d'une confirmation automatique par webhook ou d'une validation sous 30 minutes par le Super Administrateur avec émission immédiate d'une facture officielle et d'un reçu fiscal horodaté.
            </p>
          </section>

          {/* Article 5 : Propriété Intellectuelle & Licence d'Utilisation */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Article 5 : Propriété Intellectuelle & Droits Concédés</span>
            </h3>
            <p>
              La plateforme logicielle SunuPost, son code source, son logo officiel "SP", son identité visuelle et sa méthode d'assistance de closing sont la propriété exclusive de SunuPost.
            </p>
            <p>
              <strong>Licence concédée au commerçant :</strong> SunuPost concède à tout utilisateur abonné une licence mondiale, non exclusive et perpétuelle d'utilisation, de modification, d'adaptation et de publication sur ses propres canaux commerciaux de tous les textes, accroches, scripts et visuels générés dans le cadre de son abonnement.
            </p>
          </section>

          {/* Article 6 : Responsabilité du Commerçant Utilisateur */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              <span>Article 6 : Responsabilité & Loyauté Commerciale</span>
            </h3>
            <p>
              Le commerçant utilisateur demeure le seul responsable légal et éditorial du contenu qu'il choisit de diffuser auprès de sa clientèle :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
              <li>Le commerçant s'engage à respecter les lois de la République du Sénégal régissant le commerce, l'affichage des prix et la protection des consommateurs.</li>
              <li>Il est formellement interdit d'utiliser SunuPost pour la promotion d'activités illégales, de produits prohibés, contrefaits ou d'escroqueries financières (tontines trompeuses, pyramides de Ponzi).</li>
              <li>SunuPost se réserve le droit de suspendre sans préavis ni indemnité tout compte ne respectant pas ces dispositions.</li>
            </ul>
          </section>

          {/* Article 7 : Résiliation & Rétractation */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>Article 7 : Résiliation & Politique de Remboursement</span>
            </h3>
            <p>
              Les abonnements SunuPost sont <strong>sans engagement de durée</strong>. L'utilisateur peut mettre fin à son abonnement à tout moment sans frais. Les modalités détaillées de remboursement et d'exercice du droit de rétractation sont consultables dans notre{' '}
              {onOpenRefund ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenRefund();
                  }}
                  className="text-emerald-700 font-bold underline cursor-pointer"
                >
                  Politique de Remboursement officielle
                </button>
              ) : (
                <span className="font-bold text-emerald-700">Politique de Remboursement officielle</span>
              )}.
            </p>
          </section>

          {/* Article 8 : Droit Applicable & Juridiction Compétente */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-700" />
              <span>Article 8 : Droit Applicable & Règlement des Litiges</span>
            </h3>
            <p>
              Les présentes CGU/CGV sont soumises au <strong>droit de la République du Sénégal</strong>. En cas de contestation ou de litige, les parties s'engagent à privilégier une conciliation amiable préalable par contact direct auprès de la direction de SunuPost. À défaut d'accord amiable, compétence expresse est attribuée aux tribunaux compétents du ressort de <strong>Dakar (Sénégal)</strong>.
            </p>
          </section>
        </div>

        {/* Footer */}
        <footer className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {onOpenPrivacy && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPrivacy();
                }}
                className="text-emerald-800 font-bold hover:underline cursor-pointer"
              >
                Politique de Confidentialité
              </button>
            )}
            {onOpenRefund && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRefund();
                }}
                className="text-emerald-800 font-bold hover:underline cursor-pointer"
              >
                Politique de Remboursement
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
          >
            Fermer et accepter
          </button>
        </footer>
      </div>
    </div>
  );
};
