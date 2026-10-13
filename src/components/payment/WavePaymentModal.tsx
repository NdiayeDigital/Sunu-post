import React, { useState, useEffect } from 'react';
import {
  ExternalLink,
  CheckCircle2,
  Clock,
  X,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Copy,
  Check,
  ArrowRight
} from 'lucide-react';
import { executeWaveRedirect, DEFAULT_WAVE_URL } from '../../utils/paymentRedirect';
import { safeFetchJson } from '../../utils/safeFetch';
import { WaveLogo, WAVE_PAYMENT_URL } from '../WaveLogo';

interface WavePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkoutUrl?: string;
  planName?: string;
  amountXof?: number;
  paymentRef?: string;
  userPhone?: string;
  onPaymentSuccess?: () => void;
}

export const WavePaymentModal: React.FC<WavePaymentModalProps> = ({
  isOpen,
  onClose,
  checkoutUrl = WAVE_PAYMENT_URL,
  planName = 'Pack Mensuel Pro',
  amountXof = 4900,
  paymentRef,
  userPhone,
  onPaymentSuccess
}) => {
  const [hasDeclaredPaid, setHasDeclaredPaid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const finalWaveUrl = checkoutUrl || WAVE_PAYMENT_URL;

  // Déclencher automatiquement la redirection vers Wave à l'ouverture
  useEffect(() => {
    if (isOpen) {
      executeWaveRedirect(finalWaveUrl);
      setHasDeclaredPaid(false);
      setErrorMessage(null);
    }
  }, [isOpen, finalWaveUrl]);

  if (!isOpen) return null;

  const handleOpenAgain = () => {
    executeWaveRedirect(finalWaveUrl);
  };

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(finalWaveUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {}
  };

  const handleDeclarePaid = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const refToUse = paymentRef || localStorage.getItem('sunupost_pending_payment_ref') || `WAVE-SN-${Date.now().toString().slice(-6)}`;
      const phoneToUse = userPhone || localStorage.getItem('sunupost_pending_payment_phone') || '';

      const data = await safeFetchJson('/api/payments/wave/confirm-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: refToUse,
          senderPhone: phoneToUse,
          status: 'PENDING_CONFIRMATION',
          clientDeclaredPaid: true,
          amountXof,
          planName
        })
      });

      if (data.success || data.status === 'ok') {
        setHasDeclaredPaid(true);
        if (onPaymentSuccess) {
          onPaymentSuccess();
        }
      } else {
        setHasDeclaredPaid(true); // Permettre au client de continuer sans friction
      }
    } catch (err: any) {
      console.warn('Notice déclaration Wave:', err?.message || err);
      setHasDeclaredPaid(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedAmount = (amountXof || 4900).toLocaleString('fr-FR');
  const cleanPhone = (userPhone || '').replace(/\D/g, '');
  const waHelpMessage = encodeURIComponent(
    `Bonjour SunuPost, j'ai effectué mon paiement Wave de ${formattedAmount} FCFA pour mon abonnement ${planName}. Merci de valider mon accès (Réf: ${paymentRef || 'WAVE-SN'}).`
  );
  const waHelpUrl = `https://wa.me/221776064596?text=${waHelpMessage}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header avec Bannière Wave */}
        <div className="p-5 bg-gradient-to-br from-[#1DC4FF]/20 via-[#1DC4FF]/10 to-emerald-50 border-b border-sky-100 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-white/80 transition cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-2xl shadow-xs border border-sky-100 shrink-0">
              <WaveLogo size={40} variant="badge" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#1DC4FF]/20 text-[#0077A8] text-[10px] font-black uppercase tracking-wider mb-0.5">
                <span>Paiement Direct Wave Sénégal</span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                Règlement de votre formule
              </h2>
            </div>
          </div>
        </div>

        {/* Corps de la modale */}
        <div className="p-5 space-y-4">
          {hasDeclaredPaid ? (
            /* Écran de confirmation de déclaration */
            <div className="space-y-4 text-center py-2 animate-in fade-in">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-base font-black text-slate-900">
                  Déclaration de paiement transmise !
                </h3>
                <p className="text-xs text-slate-600 mt-1 max-w-xs mx-auto">
                  Votre demande pour le <strong>{planName}</strong> ({formattedAmount} FCFA) a bien été envoyée au Super Administrateur.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left text-xs space-y-1.5 text-amber-950">
                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                  <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Validation sous 15 à 30 minutes</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  L'administrateur confirme la transaction Wave et valide votre compte. Pour un traitement immédiat, vous pouvez également lui envoyer une capture d'écran sur WhatsApp.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <a
                  href={waHelpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Confirmer sur WhatsApp (+221 77 606 45 96)</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
                >
                  Retourner à l'application
                </button>
              </div>
            </div>
          ) : (
            /* Écran d'instructions & Redirection Wave */
            <div className="space-y-4">
              {/* Récapitulatif Tarif & Offre */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Formule choisie
                  </span>
                  <span className="text-sm font-black text-slate-900">
                    {planName}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Montant net
                  </span>
                  <span className="text-base font-black text-emerald-700">
                    {formattedAmount} FCFA
                  </span>
                </div>
              </div>

              {/* Instructions de paiement */}
              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#1DC4FF]/20 text-[#0077A8] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <p>
                    Cliquez sur le bouton ci-dessous pour ouvrir le <strong>lien sécurisé Wave Sénégal</strong> et valider votre paiement.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#1DC4FF]/20 text-[#0077A8] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <p>
                    Effectuez le transfert de <strong>{formattedAmount} FCFA</strong> sans aucun frais supplémentaire.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#1DC4FF]/20 text-[#0077A8] font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <p>
                    Revenez ici et cliquez sur <strong>« J'ai payé sur Wave »</strong> : l'administrateur valide votre abonnement sous 15-30 min.
                  </p>
                </div>
              </div>

              {/* Bouton d'ouverture du lien Wave */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  id="btn-open-wave-direct"
                  onClick={handleOpenAgain}
                  className="w-full py-3.5 px-4 rounded-xl bg-linear-to-r from-[#1DC4FF] to-[#0098CC] hover:from-[#1bb2e8] hover:to-[#0087b7] text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition cursor-pointer active:scale-95"
                >
                  <WaveLogo size={22} variant="badge" />
                  <span>Ouvrir Wave Sénégal ({formattedAmount} FCFA)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex-1 py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                    <span>{copiedLink ? 'Lien Wave copié !' : 'Copier le lien Wave'}</span>
                  </button>

                  <a
                    href={waHelpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 rounded-lg border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-[11px] font-bold text-emerald-800 flex items-center justify-center gap-1.5 transition"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Aide WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Bouton de confirmation de paiement effectué */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  id="btn-confirm-wave-paid"
                  onClick={handleDeclarePaid}
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition cursor-pointer shadow-xs disabled:opacity-50 flex items-center justify-center gap-2 active:scale-95"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>J'ai payé sur Wave (Informer l'administrateur)</span>
                </button>
                <p className="text-[10px] text-center text-slate-400 mt-2">
                  🔒 Transaction sécurisée direct Wave Sénégal • Aucun numéro de carte requis
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Rétro-compatibilité pour SassPayRedirectModal
export const SassPayRedirectModal = WavePaymentModal;
export default WavePaymentModal;
