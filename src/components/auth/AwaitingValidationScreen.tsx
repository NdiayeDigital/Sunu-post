import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  MessageCircle,
  LogOut,
  ShieldCheck,
  CreditCard,
  Building2,
  Phone,
  Sparkles
} from 'lucide-react';
import { User, BusinessProfile, Subscription } from '../../types';
import { LogoSP } from '../LogoSP';
import { safeFetchJson } from '../../utils/safeFetch';

interface AwaitingValidationScreenProps {
  currentUser: User;
  profile: BusinessProfile | null;
  subscription: Subscription | null;
  onRefresh: () => Promise<void> | void;
  onLogout: () => void;
}

export const AwaitingValidationScreen: React.FC<AwaitingValidationScreenProps> = ({
  currentUser,
  profile,
  subscription,
  onRefresh,
  onLogout
}) => {
  const [isChecking, setIsChecking] = useState(false);
  const [isActivatingTrial, setIsActivatingTrial] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleActivateInstantTrial = async () => {
    setIsActivatingTrial(true);
    setFeedbackMessage(null);
    try {
      const data = await safeFetchJson('/api/subscriptions/activate-instant-trial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        }
      });
      if (data.success) {
        setIsSuccess(true);
        setFeedbackMessage("⚡ Mode Essai Immédiat 24h activé ! Ouverture de votre espace...");
        setTimeout(async () => {
          await onRefresh();
        }, 600);
      } else {
        setFeedbackMessage(data.error?.message || "Erreur lors de l'activation de l'essai 24h.");
      }
    } catch {
      setFeedbackMessage("Erreur réseau. Veuillez réessayer.");
    } finally {
      setIsActivatingTrial(false);
    }
  };

  const pendingPlanName =
    subscription?.pendingPlanName ||
    (subscription?.pendingPlanId === 'plan_annuel_vip' ? 'Pack Annuel VIP' : 'Pack Mensuel Pro');

  const pendingPrice =
    subscription?.pendingPlanId === 'plan_annuel_vip' ? '39 900 FCFA / an' : '4 900 FCFA / mois';

  const paymentRef =
    subscription?.pendingPaymentRef ||
    (typeof window !== 'undefined' ? localStorage.getItem('sunupost_pending_payment_ref') : null) ||
    'SAS-SN-EN-COURS';

  const handleCheckValidation = async () => {
    setIsChecking(true);
    setFeedbackMessage(null);
    try {
      // 1. Fetch current subscription status from server
      const json = await safeFetchJson(`/api/subscriptions/current?userId=${currentUser.id}`);
      
      if (json.success && json.data) {
        const sub = json.data;
        if (sub.status === 'ACTIVE' && sub.paymentStatus === 'APPROVED') {
          setIsSuccess(true);
          setFeedbackMessage('Félicitations ! Votre paiement a été validé par le Super Administrateur. Accès en cours...');
          setTimeout(async () => {
            await onRefresh();
          }, 1200);
          return;
        }
      }

      // Also try to check via Wave verify endpoint if ref exists
      if (paymentRef && !paymentRef.includes('EN-COURS')) {
        const vData = await safeFetchJson(`/api/payments/wave/verify/${paymentRef}`);
        if (vData.success && vData.verified && vData.status === 'PAID') {
          setIsSuccess(true);
          setFeedbackMessage('Félicitations ! Votre paiement Wave a été confirmé par l’administrateur. Accès en cours...');
          setTimeout(async () => {
            await onRefresh();
          }, 1200);
          return;
        }
      }

      setFeedbackMessage(
        "Votre paiement Wave est actuellement en cours de vérification par l'administrateur. Dès confirmation, votre abonnement sera immédiatement activé."
      );
    } catch {
      setFeedbackMessage("Vérification en cours... Veuillez réessayer dans quelques instants.");
    } finally {
      setIsChecking(false);
    }
  };

  const whatsappSupportUrl = `https://wa.me/221776064596?text=${encodeURIComponent(
    `Bonjour Administrateur SunuPost, j'ai envoyé mon paiement Wave pour ma boutique ${
      profile?.businessName || currentUser.name
    } (${currentUser.phone}) sous la référence ${paymentRef}. Pourriez-vous valider mon accès ? Merci !`
  )}`;

  return (
    <div className="min-h-screen w-full bg-linear-to-b from-slate-900 via-slate-900 to-slate-950 text-white flex flex-col justify-between p-4 sm:p-6 font-sans">
      {/* Top Navbar */}
      <header className="w-full max-w-3xl mx-auto flex items-center justify-between py-2 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center p-1">
            <LogoSP size="xs" className="max-w-[26px] max-h-[26px] object-contain" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tight text-white">SunuPost</h1>
            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
              Activation Officielle
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition border border-slate-700 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Déconnexion</span>
        </button>
      </header>

      {/* Main Content Card */}
      <main className="w-full max-w-xl mx-auto my-auto py-8">
        <div className="bg-slate-800/90 backdrop-blur-md rounded-3xl border border-slate-700 shadow-2xl p-6 sm:p-8 space-y-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-black uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5 animate-pulse" />
              <span>En attente de validation</span>
            </span>

            <span className="text-[11px] font-mono text-slate-400">
              Réf: <span className="text-white font-bold">{paymentRef}</span>
            </span>
          </div>

          {/* Heading */}
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Paiement Wave Sénégal transmis !
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Votre demande pour le <span className="font-bold text-emerald-400">{pendingPlanName}</span> ({pendingPrice}) a bien été enregistrée.
              L'administrateur confirme la réception de votre virement Wave pour activer votre formule.
            </p>
          </div>

          {/* Merchant Details Box */}
          <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-500" /> Boutique
              </span>
              <span className="font-bold text-white">
                {profile?.businessName || currentUser.name}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-500" /> Téléphone / WhatsApp
              </span>
              <span className="font-bold text-white font-mono">
                {currentUser.phone}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
              <span className="text-slate-400 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-slate-500" /> Pack choisi
              </span>
              <span className="font-black text-emerald-400">
                {pendingPlanName} ({pendingPrice})
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-500" /> Mode de règlement
              </span>
              <span className="font-bold text-sky-400">
                🌊 Wave Sénégal
              </span>
            </div>
          </div>

          {/* Feedback Message if any */}
          {feedbackMessage && (
            <div
              className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 ${
                isSuccess
                  ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-200'
                  : 'bg-amber-950/60 border border-amber-500/40 text-amber-200'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              )}
              <p className="leading-relaxed">{feedbackMessage}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            {/* Débloquer l'accès immédiat 24h sans attendre */}
            <button
              type="button"
              id="btn-activate-instant-trial-24h"
              onClick={handleActivateInstantTrial}
              disabled={isActivatingTrial}
              className="w-full py-3.5 px-4 rounded-2xl bg-linear-to-r from-amber-400 via-amber-300 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 active:scale-98 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <Sparkles className={`w-4 h-4 text-slate-950 ${isActivatingTrial ? 'animate-spin' : ''}`} />
              <span>
                {isActivatingTrial ? 'Ouverture de votre espace...' : '⚡ Débloquer l’Essai Immédiat 24h (Accès Direct)'}
              </span>
            </button>

            {/* Primary: Check validation status */}
            <button
              type="button"
              id="btn-check-validation-status"
              onClick={handleCheckValidation}
              disabled={isChecking}
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-black text-sm shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
              <span>
                {isChecking ? 'Vérification en cours...' : 'Vérifier si mon compte a été validé'}
              </span>
            </button>

            {/* Secondary: Open Wave checkout if not yet paid */}
            <a
              href="https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-[#1DC3F4]/20 hover:bg-[#1DC3F4]/30 text-sky-200 hover:text-white font-bold text-xs flex items-center justify-center gap-2 transition border border-sky-400/50 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Ouvrir la page de paiement Wave (si non finalisé)</span>
            </a>

            {/* WhatsApp Super Admin Contact */}
            <a
              href={whatsappSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 hover:text-emerald-200 font-bold text-xs flex items-center justify-center gap-2 transition border border-emerald-800/60 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Contacter le Super Administrateur sur WhatsApp</span>
            </a>
          </div>

          <p className="text-[11px] text-center text-slate-400">
            Une fois votre virement Wave validé par l'administrateur, votre abonnement sera activé sans interruption.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-3xl mx-auto py-3 text-center text-xs text-slate-500 border-t border-slate-800">
        SunuPost • Plateforme d'activation commerciale du Sénégal
      </footer>
    </div>
  );
};
