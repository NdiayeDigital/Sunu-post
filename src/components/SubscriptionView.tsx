import React from 'react';
import {
  CreditCard,
  CheckCircle,
  Sparkles,
  Zap,
  ShieldCheck,
  QrCode,
  Smartphone,
  Check,
  Clock,
  ArrowRight,
  HelpCircle,
  Layers,
  X,
  ExternalLink,
  MessageCircle,
  Copy,
  Lock,
  AlertTriangle
} from 'lucide-react';
import { Plan, Subscription, Payment, User } from '../types';
import { PLANS } from '../data/seedData';
import { WaveLogo, WavePayButton, WAVE_PAYMENT_URL, WAVE_CLICKABLE_NOTICE } from './WaveLogo';
import { WavePaymentModal } from './payment/WavePaymentModal';
import { executeWaveRedirect, DEFAULT_WAVE_URL } from '../utils/paymentRedirect';
import { getSavedCredentials } from '../utils/offlineStorage';
import { safeFetchJson } from '../utils/safeFetch';

interface SubscriptionViewProps {
  currentUser: User;
  subscription: Subscription | null;
  onRefresh: () => Promise<void>;
  onClose?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  currentUser,
  subscription,
  onRefresh,
  onClose,
  onNavigateTab
}) => {
  const [selectedPlan, setSelectedPlan] = React.useState<Plan | null>(null);
  const provider = 'WAVE';
  const [senderPhone, setSenderPhone] = React.useState(currentUser.phone || '+221 77 654 32 10');
  const [referenceInput, setReferenceInput] = React.useState('');
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [paymentResult, setPaymentResult] = React.useState<{ payment: Payment; waveQrData?: string; instructions?: string } | null>(null);
  const [paymentHistory, setPaymentHistory] = React.useState<Payment[]>([]);

  // Load payment history safely via user-isolated endpoint
  const loadPayments = React.useCallback(async () => {
    try {
      const creds = getSavedCredentials();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (currentUser?.id) {
        headers['x-user-id'] = currentUser.id;
      }
      if (creds?.sessionToken) {
        headers['Authorization'] = `Bearer ${creds.sessionToken}`;
      }
      const json = await safeFetchJson('/api/payments/my-history', { headers });
      if (json.success && Array.isArray(json.data)) {
        setPaymentHistory(json.data);
      }
    } catch (err) {
      console.error(err);
    }
  }, [currentUser?.id]);

  React.useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const currentPlanId = subscription?.planId || 'plan_decouverte';
  // Active validated paid subscription (not expired)
  const isPaidActive = Boolean(
    subscription?.status === 'ACTIVE' &&
    (subscription?.plan?.priceXof || 0) > 0 &&
    !subscription?.isExpired
  );
  // Has the merchant ever had a validated paid subscription?
  const hasHadPaidSubscription = Boolean(
    subscription?.hasHadPaidSubscription ||
    paymentHistory.some(p => p.status === 'PAID' && p.amountXof > 0)
  );
  // Subscription expiration states
  const isExpired = Boolean(subscription?.isExpired || subscription?.status === 'EXPIRED');
  const isTrialExpired = isExpired && !hasHadPaidSubscription;
  // Has previous paid monthly subscription ended (after 30 / 31 days)?
  const isPaidSubscriptionFinished = hasHadPaidSubscription && (isExpired || (subscription?.daysLeft === 0 && !isPaidActive));
  const trialDaysLeft = subscription?.trialDaysLeft ?? 0;
  const daysLeft = subscription?.daysLeft ?? 30;

  // Pending payment awaiting validation by Super Admin
  const pendingPayment = paymentHistory.find(p => p.status === 'PENDING_CONFIRMATION');
  const hasPendingPayment = Boolean(pendingPayment);

  // Exclusive monthly payment flow (Filter out weekly plan so payment is monthly & annual only)
  const visiblePlans = PLANS.filter(p => p.id !== 'plan_hebdo');

  const [waveModalState, setWaveModalState] = React.useState<{
    isOpen: boolean;
    checkoutUrl: string;
    planName: string;
    amountXof: number;
    paymentRef: string;
  }>({
    isOpen: false,
    checkoutUrl: WAVE_PAYMENT_URL,
    planName: 'Pack Mensuel Pro',
    amountXof: 4900,
    paymentRef: ''
  });

  const handleInitiatePayment = async (plan: Plan) => {
    setIsProcessing(true);
    try {
      const resData = await safeFetchJson('/api/payments/wave/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan.id,
          senderPhone: currentUser.phone || '',
          businessName: currentUser.name || '',
          userId: currentUser.id,
          email: currentUser.email || '',
          provider: 'WAVE'
        })
      });

      const checkoutUrl = resData?.data?.checkoutUrl || WAVE_PAYMENT_URL;
      const ref = resData?.data?.reference || `WAVE-SN-${Date.now().toString().slice(-6)}`;

      try {
        localStorage.setItem('sunupost_pending_payment_ref', ref);
        localStorage.setItem('sunupost_pending_payment_plan', plan.id);
        localStorage.setItem('sunupost_pending_payment_phone', currentUser.phone || '');
      } catch {}

      // 1. Déclencher immédiatement la redirection directe Wave
      executeWaveRedirect(checkoutUrl);

      // 2. Ouvrir la modale Wave pour garantir l'accès direct et la confirmation
      setWaveModalState({
        isOpen: true,
        checkoutUrl,
        planName: plan.name,
        amountXof: plan.priceXof,
        paymentRef: ref
      });
    } catch (err) {
      console.warn('Erreur création checkout Wave, redirection fallback directe:', err);
      executeWaveRedirect(WAVE_PAYMENT_URL);
      setWaveModalState({
        isOpen: true,
        checkoutUrl: WAVE_PAYMENT_URL,
        planName: plan.name,
        amountXof: plan.priceXof,
        paymentRef: `WAVE-SN-${Date.now().toString().slice(-6)}`
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmProof = async () => {
    if (!paymentResult) return;
    setIsProcessing(true);
    try {
      const json = await safeFetchJson('/api/payments/submit-proof', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify({
          paymentId: paymentResult.payment.id,
          reference: referenceInput,
          senderPhone
        })
      });
      if (json.success) {
        await onRefresh();
        setSelectedPlan(null);
        setPaymentResult(null);
        await loadPayments();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Cancel pending payment request (reverts button to "Choisir offre mensuelle")
  const handleCancelPendingPayment = async (paymentId: string) => {
    setIsProcessing(true);
    try {
      const json = await safeFetchJson(`/api/payments/${paymentId}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        }
      });
      if (json.success) {
        await onRefresh();
        await loadPayments();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Navigation Bar with Clear Close Cross / Return Button */}
      <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-2xs">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900">Espace Paiement & Formules d'Abonnement</h2>
            <p className="text-[11px] text-slate-500 font-medium">Gérez votre souscription Wave en toute transparence</p>
          </div>
        </div>

        {/* Prominent Cross / Return Button to quit payment page */}
        <button
          type="button"
          id="btn-quit-subscription-view"
          onClick={() => {
            if (onClose) {
              onClose();
            } else if (onNavigateTab) {
              onNavigateTab('home');
            } else if (typeof window !== 'undefined') {
              window.location.hash = '#home';
            }
          }}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition cursor-pointer"
        >
          <X className="w-4 h-4 text-slate-800" />
          <span>Quitter la page de paiement</span>
        </button>
      </div>

      {/* 7-Day Free Trial Expired Security Paywall */}
      {isTrialExpired && (
        <div id="trial-expired-paywall-banner" className="p-6 sm:p-7 rounded-3xl bg-linear-to-r from-red-50 via-rose-50 to-amber-50 border-2 border-red-300 shadow-lg space-y-4 animate-in fade-in">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-slate-900">
                    Période d'essai gratuit de 7 jours terminée
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 font-black text-[11px] border border-red-200">
                    Accès sécurisé verrouillé
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed max-w-2xl">
                  Vos 7 jours de gratuité associés à votre e-mail <strong>{currentUser.email}</strong> et votre téléphone <strong>{currentUser.phone}</strong> sont arrivés à leur terme. Conformément aux règles de sécurité, vous devez obligatoirement activer une formule payante pour continuer à naviguer sur SunuPost et recevoir vos idées commerciales personnalisées.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleInitiatePayment(visiblePlans.find(p => p.id === 'plan_mensuel_pro') || visiblePlans[1])}
                className="px-4 py-2.5 rounded-xl bg-[#1DC3F4] hover:bg-[#17a5cf] active:bg-[#1394bb] text-white text-xs font-black flex items-center gap-2 shadow-sm shrink-0 transition cursor-pointer"
              >
                <WaveLogo size={20} variant="badge" />
                <span>Payer directement avec Wave</span>
              </button>
              <span className="text-[10px] text-sky-900 font-medium max-w-xs text-left sm:text-right">
                Paiement direct sécurisé 5 000 FCFA / mois
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/90 border border-red-200 text-xs text-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Souscrivez ci-dessous à l'Offre Mensuelle Pro (5 000 F/mois) pour réactiver l’accès complet.</span>
            </div>
            <span className="text-[11px] font-bold text-slate-600 shrink-0">Validation Super Admin sous &lt; 24h</span>
          </div>
        </div>
      )}

      {/* Mode Payant En Attente de Validation Wave (avec Accès Actif Temporaire) */}
      {(subscription?.pendingPlanId || subscription?.paymentStatus === 'PENDING_ADMIN' || hasPendingPayment) && !isPaidActive && (
        <div id="pending-wave-banner" className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <Clock className="w-6 h-6 text-amber-600 animate-spin shrink-0" />
            <div>
              <div className="text-xs font-black text-amber-950 flex items-center gap-2">
                <span>Abonnement payant émis :</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[11px] font-black uppercase">
                  {subscription?.pendingPlanName || (pendingPayment ? pendingPayment.planName : 'Pack Mensuel Pro 4 900 FCFA')} — En Attente
                </span>
              </div>
              <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                Votre règlement Wave est en cours de validation par l'administrateur. Vous bénéficiez d'un <strong className="font-bold text-emerald-800">accès actif complet</strong>. Votre abonnement sera validé définitivement sous 15-30 min.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-bold text-amber-900 bg-white px-3 py-1.5 rounded-xl border border-amber-200">
              Validation Wave en cours
            </span>
          </div>
        </div>
      )}

      {/* 7-Day Free Trial Ongoing / J-2 & J-1 Reminder Banner */}
      {!isTrialExpired && !isPaidActive && !(subscription?.pendingPlanId || subscription?.paymentStatus === 'PENDING_ADMIN' || hasPendingPayment) && (
        <div 
          id="trial-active-banner" 
          className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
            trialDaysLeft === 1
              ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-400/50'
              : trialDaysLeft === 2
              ? 'bg-amber-50/80 border-amber-200'
              : 'bg-emerald-50 border-emerald-300'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3">
            <span className={`w-3.5 h-3.5 rounded-full mt-1 sm:mt-0 shrink-0 ${
              trialDaysLeft <= 2 ? 'bg-amber-500 animate-ping' : 'bg-emerald-500 animate-pulse'
            }`} />
            <div>
              <div className="text-xs font-black flex flex-wrap items-center gap-2">
                <span className={trialDaysLeft <= 2 ? 'text-amber-950' : 'text-emerald-950'}>
                  {trialDaysLeft === 1
                    ? '⏳ Dernier jour d\'essai gratuit (J-1) :'
                    : trialDaysLeft === 2
                    ? '⚡ Plus que 2 jours d\'essai (J-2) :'
                    : 'Période d\'essai gratuit en cours :'}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-black uppercase ${
                  trialDaysLeft === 1
                    ? 'bg-red-100 text-red-800 border border-red-200'
                    : trialDaysLeft === 2
                    ? 'bg-amber-200 text-amber-900 border border-amber-300'
                    : 'bg-emerald-200/80 text-emerald-900'
                }`}>
                  {trialDaysLeft} jour{trialDaysLeft > 1 ? 's' : ''} restant{trialDaysLeft > 1 ? 's' : ''} sur 7
                </span>
              </div>
              <p className={`text-[11px] mt-1 leading-relaxed ${
                trialDaysLeft <= 2 ? 'text-amber-900' : 'text-emerald-800'
              }`}>
                {trialDaysLeft === 1
                  ? 'Votre accès gratuit se termine demain. Passez au Pack Pro (4 900 FCFA/mois) pour continuer à recevoir chaque semaine vos prompts exclusifs et scripts WhatsApp.'
                  : trialDaysLeft === 2
                  ? 'Il ne vous reste que 48h. Ne laissez pas votre chiffre d\'affaires ralentir : anticipez votre activation Pro via Wave.'
                  : 'Vous profitez actuellement de l\'accès découverte offert. Après les 7 jours, le passage à l\'offre mensuelle sera requis.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => handleInitiatePayment(visiblePlans.find(p => p.id === 'plan_mensuel_pro') || visiblePlans[1])}
              disabled={hasPendingPayment}
              className={`px-3.5 py-2 rounded-xl text-white text-xs font-black transition shadow-xs shrink-0 flex items-center gap-1.5 ${
                trialDaysLeft <= 2
                  ? 'bg-amber-600 hover:bg-amber-700 active:scale-98'
                  : 'bg-emerald-700 hover:bg-emerald-800'
              } ${hasPendingPayment ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{trialDaysLeft === 1 ? 'Activer mon Pack Pro (4 900 F)' : 'Anticiper mon Pack Pro'}</span>
            </button>

            {/* Direct WhatsApp Proof / Support Button */}
            <a
              href={`https://wa.me/221776064596?text=${encodeURIComponent(
                `Bonjour SunuPost ! Mon compte "${currentUser.name}" (${currentUser.phone}) est à J-${trialDaysLeft} de son essai. Je souhaite activer mon Pack Pro (4 900 FCFA).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Preuve WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-gradient-to-br from-emerald-700 via-emerald-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>Abonnement Mensuel Sénégal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Investissez dans vos Ventes, Pas dans la Technique
            </h1>
            <p className="text-sm text-emerald-100 max-w-2xl leading-relaxed font-normal">
              Paiement transparent en Francs CFA (XOF), payable sans carte bancaire directement via le lien <strong className="text-white font-bold">Wave</strong>.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Current Status Pill */}
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 space-y-1">
              <div className="text-[11px] text-emerald-100 font-bold uppercase">Votre formule active</div>
              <div className="text-base font-black text-white flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isPaidActive ? 'bg-emerald-400 animate-pulse' : isTrialExpired || isPaidSubscriptionFinished ? 'bg-red-400' : 'bg-amber-400 animate-pulse'}`} />
                {subscription?.plan?.name || 'Essai Gratuit'}
              </div>
              <div className="text-xs text-amber-200 font-medium">
                {isPaidActive
                  ? `Accès actif (${daysLeft} jour${daysLeft > 1 ? 's' : ''} restant${daysLeft > 1 ? 's' : ''})`
                  : isPaidSubscriptionFinished
                  ? 'Abonnement mensuel terminé (30j écoulés)'
                  : isTrialExpired
                  ? 'Période d’essai terminée'
                  : `${trialDaysLeft} jours d'essai restants`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Approval Alert Banner (When payment is awaiting Super Admin validation) */}
      {pendingPayment && (
        <div className="p-5 sm:p-6 rounded-3xl bg-linear-to-r from-amber-50 via-amber-100/70 to-orange-50 border-2 border-amber-300 shadow-md space-y-3 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
                <Clock className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    Paiement en attente de validation Super Admin
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-bold text-[10px] border border-amber-300">
                    Sous &lt; 24h
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Formule demandée : <strong className="font-bold text-slate-900">{pendingPayment.planName}</strong> ({pendingPayment.amountXof.toLocaleString('fr-FR')} FCFA) • Réf : <span className="font-mono font-bold text-slate-900">{pendingPayment.reference}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCancelPendingPayment(pendingPayment.id)}
                disabled={isProcessing}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-red-50 text-red-700 border border-red-200 font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5 text-red-600" />
                <span>Annuler la demande</span>
              </button>

              <a
                href={`https://wa.me/221776064596?text=${encodeURIComponent(
                  `Bonjour SunuPost ! J'ai effectué mon transfert pour la formule ${pendingPayment.planName} (${pendingPayment.amountXof.toLocaleString('fr-FR')} FCFA). Réf: ${pendingPayment.reference}. Merci d'activer mon compte dès vérification.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp (+221 77 606 45 96)</span>
              </a>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/80 border border-amber-200 text-xs text-slate-700 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong>Vérification manuelle en cours :</strong> Le Super Admin vérifie la réception des fonds sur Wave avant d'activer votre formule complète sous moins de 24 heures. Pendant l'attente, les autres packs sont temporairement bloqués. Si vous souhaitez modifier votre choix, cliquez sur « Annuler la demande ».
            </p>
          </div>
        </div>
      )}

      {/* Plans Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {visiblePlans.map(plan => {
          const isCurrent = currentPlanId === plan.id;
          const isPopular = plan.popular;
          const isAnnual = plan.billingPeriod === 'annuel';
          const isMonthly = plan.id === 'plan_mensuel_pro';
          const isFreeTrial = plan.priceXof === 0;

          // Greyed out logic:
          // "Lorsqu'il est validé, toutes les autres packs, sauf le pack annuel, seront mis en gris et ne seront plus cliquables."
          const isOtherPackGreyedOut = Boolean(
            isPaidActive && !isAnnual && !isMonthly
          );

          return (
            <div
              key={plan.id}
              id={`plan-card-${plan.id}`}
              className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all ${
                isOtherPackGreyedOut
                  ? 'bg-slate-100/90 border-2 border-slate-200 opacity-40 grayscale pointer-events-none select-none cursor-not-allowed shadow-none'
                  : isMonthly && isPaidActive
                  ? 'bg-[#fef5f0]/80 border-2 border-[#c85b28] shadow-xl ring-2 ring-[#c85b28]/20'
                  : isMonthly && hasPendingPayment
                  ? 'bg-amber-50/70 border-2 border-amber-500 shadow-md ring-2 ring-amber-400/20'
                  : isMonthly && isPaidSubscriptionFinished
                  ? 'bg-amber-50/40 border-2 border-amber-400 shadow-md'
                  : isPopular
                  ? 'bg-[#fef5f0]/70 border-2 border-[#c85b28] shadow-xl ring-2 ring-[#c85b28]/20'
                  : isAnnual
                  ? 'bg-amber-50/70 border-2 border-amber-500 shadow-md'
                  : isTrialExpired && isFreeTrial
                  ? 'bg-red-50/40 border border-red-200 opacity-75'
                  : 'bg-white border border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              {/* Top Badge */}
              {isOtherPackGreyedOut ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full font-black text-[10px] uppercase tracking-wider shadow-xs whitespace-nowrap bg-slate-400 text-white select-none">
                  Pack désactivé
                </div>
              ) : isMonthly && hasPendingPayment ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full font-black text-[10px] uppercase tracking-wider shadow-md whitespace-nowrap bg-amber-500 text-slate-950 flex items-center gap-1">
                  <Clock className="w-3 h-3 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>Validation en attente</span>
                </div>
              ) : isMonthly && isPaidSubscriptionFinished ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full font-black text-[10px] uppercase tracking-wider shadow-md whitespace-nowrap bg-amber-600 text-white">
                  30 jours écoulés • À Renouveler
                </div>
              ) : plan.badge ? (
                <div
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full font-black text-[10px] uppercase tracking-wider shadow-md whitespace-nowrap ${
                    isPopular
                      ? 'bg-emerald-700 text-white'
                      : isAnnual
                      ? 'bg-amber-600 text-white'
                      : isTrialExpired && isFreeTrial
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-800 text-white'
                  }`}
                >
                  {isTrialExpired && isFreeTrial ? 'Expiré (7j)' : plan.badge}
                </div>
              ) : null}

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                    <span>{plan.name}</span>
                    {isAnnual && <span className="text-[11px] text-amber-700 font-bold">(12 mois)</span>}
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed min-h-[34px]">{plan.description}</p>
                </div>

                {/* Price Display */}
                <div className="pt-1 pb-2 border-b border-slate-200">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {plan.priceXof.toLocaleString('fr-FR')}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      FCFA {plan.priceXof === 0 ? '(7 jours)' : isAnnual ? '/ an' : '/ mois'}
                    </span>
                  </div>
                  <div className="text-[10px] text-emerald-800 font-bold mt-0.5">
                    {plan.priceXof === 0
                      ? '7 jours d’essai offerts sans engagement'
                      : isAnnual
                      ? 'Soit ~4 160 F/mois (10 000 F économisés)'
                      : 'Renouvellement mensuel tous les 30 jours (~165 F/jour)'}
                  </div>
                </div>

                {/* Features List */}
                <ul className="space-y-2 text-[11px] text-slate-700">
                  {plan.features?.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-[#257947] shrink-0 mt-0.5" />
                      <span className="leading-snug">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button Section */}
              <div className="pt-6">
                {/* 1. If this pack is greyed out because monthly payment is validated */}
                {isOtherPackGreyedOut ? (
                  <div className="w-full py-3 rounded-xl bg-slate-200 text-slate-400 text-center text-xs font-bold cursor-not-allowed select-none border border-slate-300">
                    <span>Pack désactivé</span>
                  </div>
                ) : isMonthly ? (
                  /* 2. Monthly Pack Button States */
                  isPaidActive ? (
                    <div className="w-full py-3 rounded-xl bg-[#257947] text-white text-center text-xs font-black flex items-center justify-center gap-2 shadow-sm">
                      <CheckCircle className="w-4 h-4 text-white" />
                      <span>Formule active ({daysLeft} jour{daysLeft > 1 ? 's' : ''} restant{daysLeft > 1 ? 's' : ''} sur 30)</span>
                    </div>
                  ) : hasPendingPayment ? (
                    /* When user submitted payment for validation */
                    <div className="space-y-2">
                      <button
                        id="btn-monthly-pending-validation"
                        disabled
                        className="w-full py-3 rounded-xl bg-amber-500 text-slate-950 text-xs font-black flex items-center justify-center gap-2 shadow-md cursor-not-allowed opacity-95 border border-amber-600 select-none"
                      >
                        <Clock className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
                        <span>Paiement en attente de validation</span>
                      </button>
                      <div className="text-center">
                        <button
                          type="button"
                          onClick={() => pendingPayment && handleCancelPendingPayment(pendingPayment.id)}
                          disabled={isProcessing}
                          className="text-[11px] text-slate-500 hover:text-red-600 font-semibold underline cursor-pointer transition disabled:opacity-50"
                        >
                          Annuler la demande de paiement
                        </button>
                      </div>
                    </div>
                  ) : isPaidSubscriptionFinished ? (
                    /* When 30 days are finished (day 31) and user had a paid subscription: "Le bouton Renouveler ne s'affiche que lorsque la personne avait déjà choisi" */
                    <button
                      id="btn-renew-monthly-plan"
                      onClick={() => handleInitiatePayment(plan)}
                      disabled={isProcessing}
                      className="w-full py-3 rounded-xl bg-[#c85b28] hover:bg-[#b34e1e] active:scale-95 text-white text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                    >
                      <Zap className="w-4 h-4 text-[#f5b301]" />
                      <span>Renouveler offre mensuelle</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    /* Default state or when payment is cancelled: "le bouton Choisir offre mensuelle revient" */
                    <button
                      id="btn-choose-monthly-plan"
                      onClick={() => handleInitiatePayment(plan)}
                      disabled={isProcessing}
                      className="w-full py-3 rounded-xl bg-[#c85b28] hover:bg-[#b34e1e] active:scale-95 text-white text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                    >
                      <span>Choisir offre mensuelle</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )
                ) : isAnnual ? (
                  /* 3. Annual Pack: "sauf le pack annuel, seront mis en gris et ne seront plus cliquables" */
                  isCurrent && isPaidActive ? (
                    <div className="w-full py-3 rounded-xl bg-amber-600 text-white text-center text-xs font-black flex items-center justify-center gap-2 shadow-sm">
                      <CheckCircle className="w-4 h-4 text-white" />
                      <span>Formule VIP active ({daysLeft} jours restants)</span>
                    </div>
                  ) : hasPendingPayment ? (
                    <button
                      disabled
                      className="w-full py-3 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold cursor-not-allowed opacity-70 flex items-center justify-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Paiement en attente de validation</span>
                    </button>
                  ) : (
                    <button
                      id={`btn-choose-plan-${plan.id}`}
                      onClick={() => handleInitiatePayment(plan)}
                      disabled={isProcessing}
                      className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                    >
                      <span>Passer au Pack Annuel VIP (12 mois)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )
                ) : (
                  /* 4. Free Trial Pack */
                  isCurrent && !isTrialExpired && !isPaidActive ? (
                    <div className="w-full py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-center text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Votre formule active (7j)</span>
                    </div>
                  ) : isFreeTrial && isTrialExpired ? (
                    <div className="w-full py-2.5 rounded-xl bg-red-100 border border-red-200 text-center text-xs font-bold text-red-700 flex items-center justify-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-red-600" />
                      <span>Essai 7 jours expiré</span>
                    </div>
                  ) : (
                    <div className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-400 text-center text-xs font-medium">
                      <span>Inaccessible</span>
                    </div>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment History List */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-emerald-600" />
          Historique des Paiements Mobile Money
        </h3>

        {paymentHistory.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">Aucune transaction enregistrée pour ce compte.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {paymentHistory.map(pay => (
              <div key={pay.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-900">{pay.planName}</div>
                  <div className="text-slate-500 text-[11px]">
                    Réf : <span className="font-mono text-slate-700 font-bold">{pay.reference}</span> • {new Date(pay.createdAt).toLocaleDateString('fr-FR')} via {pay.provider}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900">{pay.amountXof.toLocaleString('fr-FR')} FCFA</div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      pay.status === 'PAID'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : pay.status === 'PENDING_CONFIRMATION'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {pay.status === 'PAID' ? 'Validé' : pay.status === 'PENDING_CONFIRMATION' ? 'En attente' : 'Échoué'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Wave Direct Redirection & Confirmation Modal */}
      <WavePaymentModal
        isOpen={waveModalState.isOpen}
        onClose={() => {
          setWaveModalState(prev => ({ ...prev, isOpen: false }));
          onRefresh();
          loadPayments();
        }}
        checkoutUrl={waveModalState.checkoutUrl}
        planName={waveModalState.planName}
        amountXof={waveModalState.amountXof}
        paymentRef={waveModalState.paymentRef}
        userPhone={currentUser.phone}
        onPaymentSuccess={async () => {
          await onRefresh();
          await loadPayments();
        }}
      />
    </div>
  );
};
