import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
  ArrowRight,
  Sparkles,
  Lock,
  Smartphone,
  CreditCard,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Clock,
  Store,
  FileText
} from 'lucide-react';
import { Plan } from '../../types';
import { PLANS } from '../../data/seedData';
import { validateSenegalPhone, formatSenegalPhone } from '../../utils/phoneValidation';
import { executeSassPayRedirect, DEFAULT_SASPAY_URL } from '../../utils/paymentRedirect';
import { safeFetchJson } from '../../utils/safeFetch';

interface DirectPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlanId?: string;
  initialPhone?: string;
  initialBusinessName?: string;
  onSuccess?: () => void;
}

export const DirectPaymentModal: React.FC<DirectPaymentModalProps> = ({
  isOpen,
  onClose,
  initialPlanId = 'plan_mensuel_pro',
  initialPhone = '',
  initialBusinessName = '',
  onSuccess
}) => {
  // Normalize initial plan: if plan_annuel or plan_annuel_vip, use plan_annuel_vip
  const normalizedInitialPlanId =
    initialPlanId === 'plan_annuel' || initialPlanId === 'plan_annuel_vip'
      ? 'plan_annuel_vip'
      : 'plan_mensuel_pro';

  const [selectedPlanId, setSelectedPlanId] = useState<string>(normalizedInitialPlanId);
  const [senderPhone, setSenderPhone] = useState(initialPhone);
  const [businessName, setBusinessName] = useState(initialBusinessName);
  const [paymentProvider, setPaymentProvider] = useState<'SASPAY' | 'WAVE'>('WAVE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const WAVE_PAYMENT_URL = 'https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/';

  // States after checkout initiated
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [activePaymentRef, setActivePaymentRef] = useState<string>('');
  const [paymentStep, setPaymentStep] = useState<'CHOOSE' | 'AWAITING_CONFIRMATION' | 'SUCCESS' | 'REJECTED'>('CHOOSE');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [countdownMinutes, setCountdownMinutes] = useState<number>(30);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(0);

  const pollIntervalRef = useRef<any>(null);
  const countdownIntervalRef = useRef<any>(null);

  useEffect(() => {
    if (initialPlanId) {
      const norm =
        initialPlanId === 'plan_annuel' || initialPlanId === 'plan_annuel_vip'
          ? 'plan_annuel_vip'
          : 'plan_mensuel_pro';
      setSelectedPlanId(norm);
    }
  }, [initialPlanId]);

  useEffect(() => {
    if (initialPhone) setSenderPhone(initialPhone);
    if (initialBusinessName) setBusinessName(initialBusinessName);
  }, [initialPhone, initialBusinessName]);

  // Clean up polling and countdown timers
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, []);

  if (!isOpen) return null;

  // Resolve current plan with strict pricing: Monthly = 4900, Annual = 39900
  const isAnnual = selectedPlanId === 'plan_annuel' || selectedPlanId === 'plan_annuel_vip';
  const currentPlan: Plan = isAnnual
    ? (PLANS.find(p => p.id === 'plan_annuel_vip' || p.billingPeriod === 'annuel') || {
        id: 'plan_annuel_vip',
        name: 'Pack Annuel VIP',
        priceXof: 39900,
        billingPeriod: 'annuel' as const,
        ideasPerWeek: 7,
        hasVisuals: true,
        hasWolofVariants: true,
        hasCampaignPacks: true,
        hasWhatsappDirect: true,
        hasHumanReview: true,
        hasClosingAssistant: true,
        description: 'Pack Annuel VIP 12 mois complets',
        features: [],
        active: true
      })
    : (PLANS.find(p => p.id === 'plan_mensuel_pro') || {
        id: 'plan_mensuel_pro',
        name: 'Pack Mensuel Pro',
        priceXof: 4900,
        billingPeriod: 'mensuel' as const,
        ideasPerWeek: 7,
        hasVisuals: true,
        hasWolofVariants: true,
        hasCampaignPacks: true,
        hasWhatsappDirect: true,
        hasHumanReview: true,
        hasClosingAssistant: true,
        description: 'Pack Mensuel Pro 30 jours',
        features: [],
        active: true
      });

  // Start 30-minute countdown for validation
  const startValidationCountdown = () => {
    setCountdownMinutes(29);
    setCountdownSeconds(59);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    countdownIntervalRef.current = setInterval(() => {
      setCountdownSeconds(prevSec => {
        if (prevSec > 0) return prevSec - 1;
        setCountdownMinutes(prevMin => {
          if (prevMin > 0) return prevMin - 1;
          clearInterval(countdownIntervalRef.current);
          return 0;
        });
        return 59;
      });
    }, 1000);
  };

  // Initiate PaySika / SASPay Checkout Redirection
  const handleInitiatePayment = async () => {
    setErrorMessage(null);

    // 1. Mandatory strict Senegal phone check (+221 77/78/76/70/75)
    const phoneValidation = validateSenegalPhone(senderPhone);
    if (!phoneValidation.isValid) {
      setErrorMessage(phoneValidation.errorMessage || 'Numéro de téléphone sénégalais invalide (+221 77, 78, 76, 70 ou 75).');
      return;
    }

    // 2. Mandatory business name check
    if (!businessName.trim()) {
      setErrorMessage('Le nom de votre boutique ou enseigne est obligatoire pour émettre votre reçu.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (paymentProvider === 'WAVE') {
        // Option 2: Paiement direct via Wave Sénégal
        const waveRef = `WAVE-${Date.now().toString().slice(-6)}`;
        setActivePaymentRef(waveRef);
        setCheckoutUrl(WAVE_PAYMENT_URL);
        setPaymentStep('AWAITING_CONFIRMATION');
        startValidationCountdown();

        try {
          localStorage.setItem('sunupost_pending_payment_ref', waveRef);
          localStorage.setItem('sunupost_pending_payment_phone', senderPhone.trim());
        } catch (e) {}

        // Redirigé vers la page de paiement Wave
        try {
          window.open(WAVE_PAYMENT_URL, '_blank', 'noopener,noreferrer');
          window.location.href = WAVE_PAYMENT_URL;
        } catch {
          window.location.href = WAVE_PAYMENT_URL;
        }
        return;
      }

      // Option 1: SassPay
      const resData = await safeFetchJson('/api/payments/saspay/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: currentPlan.id,
          senderPhone: senderPhone.trim(),
          businessName: businessName.trim(),
          provider: 'SASPAY'
        })
      });

      if (!resData.success) {
        throw new Error(resData?.error?.message || 'Impossible d’initier le paiement SassPay.');
      }

      const linkUrl = resData?.data?.checkoutUrl || WAVE_PAYMENT_URL;
      const ref = resData?.data?.reference || resData?.data?.payment?.reference;

      setCheckoutUrl(linkUrl);
      setActivePaymentRef(ref);
      setPaymentStep('AWAITING_CONFIRMATION');
      startValidationCountdown();

      // Save locally
      try {
        localStorage.setItem('sunupost_pending_payment_ref', ref);
        localStorage.setItem('sunupost_pending_payment_phone', senderPhone.trim());
      } catch (e) {}

      // Redirection directe fiable multi-mécanismes vers la page de paiement SassPay (Wave Sénégal / OM / Carte)
      executeSassPayRedirect(linkUrl);

      // Start automatic polling every 3.5 seconds to detect admin approval or rejection
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = setInterval(async () => {
        try {
          const verifyData = await safeFetchJson(`/api/payments/saspay/verify/${ref}`);
          if (verifyData.rejected || verifyData.status === 'FAILED') {
            clearInterval(pollIntervalRef.current);
            if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
            setRejectionReason(verifyData.rejectionReason || 'Paiement rejeté par l’administrateur.');
            setPaymentStep('REJECTED');
          } else if (verifyData.success && verifyData.verified && verifyData.status === 'PAID') {
            clearInterval(pollIntervalRef.current);
            if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
            setPaymentStep('SUCCESS');
            if (onSuccess) onSuccess();
          }
        } catch {
          // background poll ignore
        }
      }, 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur lors de la redirection SassPay.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Client presses "J'ai validé mon paiement avec SASPay"
  const handleClientDeclarePaidPaysika = async () => {
    if (!activePaymentRef) return;
    setIsVerifying(true);
    setErrorMessage(null);
    try {
      // 1. Notify backend that client declared paid
      await fetch('/api/payments/saspay/notify-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: activePaymentRef,
          senderPhone: senderPhone.trim()
        })
      });

      // 2. Check immediate status
      const data = await safeFetchJson(`/api/payments/saspay/verify/${activePaymentRef}`);

      if (data.rejected || data.status === 'FAILED') {
        if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
        setRejectionReason(data.rejectionReason || 'Paiement rejeté par l’administrateur.');
        setPaymentStep('REJECTED');
      } else if (data.success && data.verified && data.status === 'PAID') {
        if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
        setPaymentStep('SUCCESS');
        if (onSuccess) onSuccess();
      } else {
        setErrorMessage(
          `Votre déclaration a été enregistrée ! Votre abonnement ${currentPlan.name} a été émis et placé EN ATTENTE. Vous continuez à utiliser le mode gratuit temporairement jusqu'à la validation définitive par SASPay.`
        );
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossible de transmettre la vérification.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.18 }}
          className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative my-8"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800 shadow-2xs">
                <CreditCard className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-sm sm:text-base tracking-tight">
                  Paiement Sécurisé SASPay
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  {currentPlan.name} •{' '}
                  <strong className="text-emerald-800 font-black">
                    {currentPlan.priceXof.toLocaleString('fr-FR')} FCFA
                  </strong>{' '}
                  / {currentPlan.billingPeriod}
                </p>
              </div>
            </div>

            {/* Prominent Cross Button to Quit/Cancel */}
            <button
              type="button"
              id="btn-close-direct-payment"
              onClick={onClose}
              aria-label="Quitter et fermer la page de paiement"
              className="w-9 h-9 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* STEP: REJECTED BY ADMIN */}
            {paymentStep === 'REJECTED' ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 bg-red-100 text-red-700 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
                  <X className="w-8 h-8 text-red-600 stroke-[3]" />
                </div>
                <div className="space-y-2">
                  <span className="inline-block px-3 py-1 bg-red-100 text-red-900 rounded-full text-xs font-black uppercase tracking-wider">
                    Accès Refusé
                  </span>
                  <h4 className="font-black text-slate-900 text-base sm:text-lg">
                    Paiement non validé par l'administrateur
                  </h4>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                    L'administrateur a refusé ce paiement (Motif :{' '}
                    <span className="font-bold text-red-700">{rejectionReason || 'Vérification non concluante'}</span>).
                    Vous n'avez pas l'autorisation d'accéder à la plateforme.
                  </p>
                  {activePaymentRef && (
                    <div className="inline-block mt-2 px-3 py-1 bg-slate-100 rounded-lg text-slate-700 text-[11px] font-mono font-bold">
                      Réf : {activePaymentRef}
                    </div>
                  )}
                </div>

                <div className="pt-3 flex flex-col gap-2">
                  <a
                    href={`https://wa.me/221776064596?text=${encodeURIComponent(
                      `Bonjour Administrateur SunuPost, mon paiement SASPay Réf: ${activePaymentRef} (${currentPlan.priceXof.toLocaleString('fr-FR')} FCFA) a été refusé. Voici ma preuve de paiement.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-xs cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Contacter l'administrateur sur WhatsApp (+221 77 606 45 96)</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onSuccess) onSuccess();
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Accéder à mon espace commerçant
                  </button>
                </div>
              </div>
            ) : paymentStep === 'SUCCESS' ? (
              /* STEP 1: SUCCESS CONFIRMATION */
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-slate-900 text-base sm:text-lg">
                    Reçu validé et abonnement activé !
                  </h4>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                    Votre paiement de{' '}
                    <strong>{currentPlan.priceXof.toLocaleString('fr-FR')} FCFA</strong> a été
                    validé par l'administrateur avec succès. Votre facture est maintenant en statut{' '}
                    <strong className="text-emerald-700">« Reçu validé »</strong>.
                  </p>
                  {activePaymentRef && (
                    <div className="inline-block mt-2 px-3 py-1 bg-slate-100 rounded-lg text-slate-700 text-[11px] font-mono font-bold">
                      Référence : {activePaymentRef}
                    </div>
                  )}
                </div>

                <div className="pt-3 flex flex-col gap-2">
                  <a
                    href={`https://wa.me/221776064596?text=${encodeURIComponent(
                      `Bonjour SunuPost ! J'ai validé mon abonnement ${currentPlan.name} (${currentPlan.priceXof.toLocaleString('fr-FR')} FCFA). Réf: ${activePaymentRef}. Merci de m'envoyer le reçu officiel.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-xs cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Recevoir mon reçu officiel sur WhatsApp (+221 77 606 45 96)</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onSuccess) onSuccess();
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Accéder à mon espace SunuPost
                  </button>
                </div>
              </div>
            ) : paymentStep === 'AWAITING_CONFIRMATION' ? (
              /* STEP 2: ADMIN VALIDATION REQUIRED & COUNTDOWN */
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                      <Clock className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
                    </div>
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[10px] font-black uppercase tracking-wider">
                        Validation Admin Requise
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        En attente d'approbation par l'administrateur
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Avant que votre paiement soit validé,{' '}
                        <strong>l'administrateur doit obligatoirement approuver le paiement</strong>. Si l'administrateur refuse le paiement, l'accès à la plateforme ne sera pas accordé.
                      </p>
                    </div>
                  </div>

                  {/* 30-Minute Countdown Display */}
                  <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span>Délai de traitement estimé :</span>
                    </div>
                    <div className="text-sm font-mono font-black text-amber-900 bg-amber-100 px-3 py-1 rounded-lg">
                      {String(countdownMinutes).padStart(2, '0')}:
                      {String(countdownSeconds).padStart(2, '0')}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs border-t border-amber-200">
                    <span className="text-slate-500">Référence transaction :</span>
                    <span className="font-mono font-bold text-slate-900">{activePaymentRef}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Montant :</span>
                    <span className="font-black text-emerald-800">
                      {currentPlan.priceXof.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                </div>

                {checkoutUrl && (
                  <div className="text-center">
                    <a
                      href={checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:text-emerald-800 underline"
                    >
                      <span>Accéder directement à la page sécurisée SASPay</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="space-y-2 pt-2">
                  {/* WhatsApp Screenshot Proof Button */}
                  <a
                    href={`https://wa.me/221776064596?text=${encodeURIComponent(
                      `Bonjour SunuPost ! Voici ma capture d'écran / reçu de paiement pour ma boutique "${businessName}" (Téléphone: ${senderPhone}).\n\n📌 Formule : ${currentPlan.name} (${currentPlan.priceXof.toLocaleString('fr-FR')} FCFA)\n📌 Référence : ${activePaymentRef}\n\nMerci d'activer mon abonnement dès confirmation !`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-100" />
                    <span>Envoyer ma capture d'écran de paiement sur WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    id="btn-declare-paid-saspay"
                    onClick={handleClientDeclarePaidPaysika}
                    disabled={isVerifying}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-98 text-white font-black text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>
                      {isVerifying
                        ? 'Vérification en cours...'
                        : 'J’ai validé mon paiement avec SASPay / Wave'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      setIsVerifying(true);
                      try {
                        const data = await safeFetchJson(`/api/payments/saspay/verify/${activePaymentRef}`);
                        if (data.rejected || data.status === 'FAILED') {
                          setRejectionReason(data.rejectionReason || 'Paiement refusé.');
                          setPaymentStep('REJECTED');
                        } else if (data.success && data.verified && data.status === 'PAID') {
                          setPaymentStep('SUCCESS');
                          if (onSuccess) onSuccess();
                        } else {
                          setErrorMessage("En attente : l'administrateur n'a pas encore validé votre paiement.");
                        }
                      } finally {
                        setIsVerifying(false);
                      }
                    }}
                    disabled={isVerifying}
                    className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
                    <span>Actualiser la validation de l'administrateur</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2 rounded-xl text-slate-500 hover:text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    Quitter cette fenêtre
                  </button>
                </div>
              </div>
            ) : (
              /* STEP 0: MAIN PAYMENT SELECTION (SASPAY EXCLUSIVE) */
              <>
                {/* 1. Plan Selector: Monthly 4900 vs Annual 39900 */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    1. Formule sélectionnée
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {/* Mensuel Pro 4900 */}
                    <button
                      type="button"
                      id="btn-plan-toggle-monthly"
                      onClick={() => setSelectedPlanId('plan_mensuel_pro')}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                        !isAnnual
                          ? 'bg-emerald-50/80 border-emerald-600 ring-2 ring-emerald-600/20 shadow-2xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">Pack Mensuel</span>
                        {!isAnnual && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                      </div>
                      <p className="text-sm font-black text-slate-900 mt-1">4 900 FCFA</p>
                      <span className="text-[10px] text-slate-500 font-medium">
                        Par mois • Sans engagement
                      </span>
                    </button>

                    {/* Annuel VIP 39900 */}
                    <button
                      type="button"
                      id="btn-plan-toggle-annual"
                      onClick={() => setSelectedPlanId('plan_annuel_vip')}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer relative overflow-hidden ${
                        isAnnual
                          ? 'bg-emerald-50/80 border-emerald-600 ring-2 ring-emerald-600/20 shadow-2xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="absolute top-0 right-0 bg-[#c85b28] text-white text-[9px] font-black px-1.5 py-0.5 rounded-bl-lg">
                        VIP
                      </span>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">Pack Annuel</span>
                        {isAnnual && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                      </div>
                      <p className="text-sm font-black text-slate-900 mt-1">39 900 FCFA</p>
                      <span className="text-[10px] text-emerald-700 font-bold">
                        12 mois complets • Offre VIP
                      </span>
                    </button>
                  </div>
                </div>

                {/* 2. Choix de la passerelle : SassPay ou Wave Direct */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    2. Choisissez votre moyen de paiement sécurisé
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Option 1: SassPay */}
                    <button
                      type="button"
                      id="btn-choose-provider-saspay"
                      onClick={() => setPaymentProvider('SASPAY')}
                      className={`p-3 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                        paymentProvider === 'SASPAY'
                          ? 'bg-emerald-50/90 border-emerald-600 ring-2 ring-emerald-600/20 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-slate-900">SassPay</span>
                          {paymentProvider === 'SASPAY' && (
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">
                          OM, Wave, Free & Carte Bancaire
                        </p>
                      </div>
                    </button>

                    {/* Option 2: Wave Sénégal Direct (Web) */}
                    <button
                      type="button"
                      id="btn-choose-provider-wave"
                      onClick={() => setPaymentProvider('WAVE')}
                      className={`p-3 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                        paymentProvider === 'WAVE'
                          ? 'bg-sky-50/90 border-sky-500 ring-2 ring-sky-500/20 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-slate-900">Wave Sénégal</span>
                          {paymentProvider === 'WAVE' && (
                            <span className="w-2 h-2 rounded-full bg-sky-500" />
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">
                          Lien direct officiel Wave Web
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* 3. Dynamic Amount Summary */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="text-slate-600 font-medium">Montant à régler :</span>
                    <div className="text-[10px] text-slate-400">
                      Validation préalable obligatoire par l'administrateur
                    </div>
                  </div>
                  <span className="font-black text-lg text-emerald-800">
                    {currentPlan.priceXof.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>

                {/* 4. Mandatory Fields: Phone + Business Name + Commercial Code */}
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Numéro de téléphone <span className="text-rose-600">*</span>{' '}
                      <span className="text-[10px] font-normal text-slate-500">(utilisé pour votre compte)</span>
                    </label>
                    <div className="relative">
                      <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        id="input-payment-phone"
                        required
                        value={senderPhone}
                        onChange={e => setSenderPhone(e.target.value)}
                        placeholder="+221 77 000 00 00"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium bg-slate-50 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nom de votre boutique / commerce <span className="text-rose-600">*</span>{' '}
                      <span className="text-[10px] font-normal text-slate-500">(obligatoire)</span>
                    </label>
                    <div className="relative">
                      <Store className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        id="input-payment-business"
                        required
                        value={businessName}
                        onChange={e => setBusinessName(e.target.value)}
                        placeholder="Ex: Boutique Awa Mode Dakar"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium bg-slate-50 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* 5. Payment Action: "Payer avec SassPay" ou "Payer avec Wave" */}
                <div className="pt-2 space-y-2.5">
                  <button
                    type="button"
                    id="btn-confirm-saspay-checkout"
                    onClick={handleInitiatePayment}
                    disabled={isSubmitting}
                    className={`w-full py-3.5 rounded-xl font-black text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                      isSubmitting
                        ? 'bg-slate-400 text-white cursor-not-allowed'
                        : paymentProvider === 'WAVE'
                        ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-600/25'
                        : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-emerald-700/25'
                    }`}
                  >
                    {paymentProvider === 'WAVE' ? (
                      <Smartphone className="w-4 h-4 text-sky-200" />
                    ) : (
                      <CreditCard className="w-4 h-4 text-emerald-200" />
                    )}
                    <span>
                      {isSubmitting
                        ? paymentProvider === 'WAVE'
                          ? 'Redirection vers Wave en cours...'
                          : 'Redirection vers SassPay en cours...'
                        : paymentProvider === 'WAVE'
                        ? `Payer avec Wave (${currentPlan.priceXof.toLocaleString('fr-FR')} FCFA)`
                        : `Payer avec SassPay (${currentPlan.priceXof.toLocaleString('fr-FR')} FCFA)`}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </button>

                  {/* PROMINENT CLOSE / QUIT BUTTON */}
                  <button
                    type="button"
                    id="btn-cancel-direct-payment"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <X className="w-4 h-4 text-slate-500" />
                    <span>Annuler et quitter la page de paiement</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
