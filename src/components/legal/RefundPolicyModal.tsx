import React from 'react';
import { X, RotateCcw, ShieldCheck, CheckCircle2, Clock, AlertCircle, HelpCircle, Phone, Mail } from 'lucide-react';
import { LogoSP } from '../LogoSP';

interface RefundPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTerms?: () => void;
}

export const RefundPolicyModal: React.FC<RefundPolicyModalProps> = ({
  isOpen,
  onClose,
  onOpenTerms
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="refund-policy-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="refund-policy-title" className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Politique Officielle de Remboursement
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                  Garantie Commerçant
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Conditions de rétractation, résiliation et remboursement au Sénégal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
            aria-label="Fermer la politique de remboursement"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {/* Garantie d'essai sans risque */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-xs sm:text-sm text-emerald-900">
                Transparence & Garantie Sans Risque SunuPost
              </h3>
              <p className="text-xs text-emerald-900/90 mt-0.5 leading-relaxed">
                Notre priorité absolue est la satisfaction des commerçants du Sénégal. Nous offrons systématiquement <strong>7 jours d'essai gratuit</strong> sans carte bancaire pour tester toutes les fonctionnalités avant tout engagement payant.
              </p>
            </div>
          </div>

          {/* Article 1 : Remboursement à 100% garanti */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>1. Cas où le remboursement à 100% est automatique et garanti</span>
            </h3>
            <p className="text-xs text-slate-700">
              SunuPost procède à un remboursement intégral et sans contestation dans les cas suivants :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
              <li><strong>Double prélèvement accidentel :</strong> En cas d'erreur de transaction ou de double validation via SASPay, Wave ou Mobile Money, le trop-perçu vous est restitué sous 24 à 48 heures.</li>
              <li><strong>Anomalie technique avérée :</strong> Si une défaillance technique majeure de nos serveurs empêche l'accès à vos publications pendant plus de 72 heures consécutives.</li>
              <li><strong>Paiement non validé :</strong> Si votre paiement n'a pas pu être associé à votre compte et que vous ne souhaitez plus activer le service.</li>
            </ul>
          </section>

          {/* Article 2 : Droit de rétractation */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-700" />
              <span>2. Droit de rétractation (Abonnement Mensuel et Annuel)</span>
            </h3>
            <p className="text-xs text-slate-700">
              Conformément aux dispositions régissant les contrats électroniques de services au Sénégal (Code des Obligations Civiles et Commerciales) :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
              <li>L'utilisateur dispose d'un délai légal de <strong>sept (7) jours francs</strong> à compter du paiement de son abonnement pour formuler une demande de rétractation s'il n'a pas consommé plus de 30% des générations éditoriales du mois.</li>
              <li>Au-delà de ce délai ou en cas d'utilisation intensive du service, le montant payé reste acquis au titre de la période entamée, mais l'abonnement ne sera pas renouvelé pour la période suivante.</li>
            </ul>
          </section>

          {/* Article 3 : Résiliation sans engagement */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-emerald-700" />
              <span>3. Résiliation libre et sans frais cachés</span>
            </h3>
            <p className="text-xs text-slate-700">
              Tous nos abonnements sont <strong>sans engagement de durée</strong>. Vous pouvez décider d'arrêter à tout moment depuis votre tableau de bord ou en contactant notre équipe d'assistance. Aucun prélèvement automatique non consenti n'est pratiqué sans validation explicite préalable.
            </p>
          </section>

          {/* Article 4 : Délais et mode de remboursement */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-emerald-700" />
              <span>4. Modalités pratiques de remboursement</span>
            </h3>
            <p className="text-xs text-slate-700">
              Les remboursements sont effectués directement sur le même canal de paiement utilisé lors de la commande (transfert direct <strong>Wave</strong> ou <strong>Mobile Money</strong> sur le numéro de téléphone émetteur). Le délai de traitement bancaire effectif est de <strong>1 à 3 jours ouvrés</strong>.
            </p>
          </section>

          {/* Contact Support */}
          <section className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-800 space-y-1">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-emerald-700" />
              <span>Comment faire une demande de remboursement ?</span>
            </h4>
            <p>Il vous suffit de contacter directement notre service clientèle en précisant votre numéro de téléphone et la référence de paiement :</p>
            <div className="pt-1 space-y-0.5">
              <p><strong>WhatsApp Support :</strong> +221 77 606 45 96</p>
              <p><strong>Email officiel :</strong> mouhamadoualaminn@gmail.com</p>
              <p><strong>Délai de réponse moyen :</strong> Moins de 2 heures en journée ouvrée.</p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <p className="text-[11px] text-slate-600">
            Réf : POL-REM-SN-2026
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
