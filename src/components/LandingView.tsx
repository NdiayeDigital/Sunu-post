import React from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  ArrowRight,
  CheckCircle,
  ShieldCheck,
  MapPin,
  Lock,
  Check,
  TrendingUp,
  Store,
  Layers,
  HelpCircle,
  CreditCard,
  Building2,
  Clock,
  Phone,
  Menu,
  X,
  ExternalLink,
  MessageCircle
} from 'lucide-react';
import { SECTORS, LOCATIONS, PLANS } from '../data/seedData';
import { EditorialSchedule } from '../types';
import { TestimonialsSection } from './TestimonialsSection';
import { RegisterWizardModal } from './auth/RegisterWizardModal';
import { LoginModal } from './auth/LoginModal';
import { LogoSP } from './LogoSP';
import { safeFetchJson } from '../utils/safeFetch';
import { CGUModal } from './legal/CGUModal';
import { 
  PrivacyPolicyModal, 
  TermsOfServiceModal, 
  CookiePolicyModal, 
  RefundPolicyModal, 
  LegalNoticeModal 
} from './legal';
import { WaveLogo, WAVE_PAYMENT_URL } from './WaveLogo';
import { WavePaymentModal } from './payment/WavePaymentModal';
import { executeWaveRedirect, DEFAULT_WAVE_URL } from '../utils/paymentRedirect';
import { saveUserSession, getSavedCredentials } from '../utils/offlineStorage';

interface LandingViewProps {
  onCompleteRegistration: (userData: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    password?: string;
    businessName: string;
    sectorId: string;
    locationId: string;
    neighborhood: string;
    description: string;
    whatsappNumber: string;
    targetAudience: string;
    selectedPlanId?: string;
    commercialCode?: string;
    editorialSchedule?: EditorialSchedule;
  }) => Promise<void>;
  onDirectLogin: (userId: string, sessionData?: any) => Promise<void>;
  onDemoAccess?: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onCompleteRegistration,
  onDirectLogin
}) => {
  const [selectedPlanForRegister, setSelectedPlanForRegister] = React.useState('plan_mensuel_pro');
  const [showRegisterModal, setShowRegisterModal] = React.useState(false);
  const [showLoginModal, setShowLoginModal] = React.useState(false);
  const [loginInitialIdentifier, setLoginInitialIdentifier] = React.useState('');
  const [loginInfoMessage, setLoginInfoMessage] = React.useState('');

  const [showCGUModal, setShowCGUModal] = React.useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = React.useState(false);
  const [showTOSModal, setShowTOSModal] = React.useState(false);
  const [showCookiePolicyModal, setShowCookiePolicyModal] = React.useState(false);
  const [showRefundModal, setShowRefundModal] = React.useState(false);
  const [showLegalNoticeModal, setShowLegalNoticeModal] = React.useState(false);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  // Direct Wave Payment Modal state (no login/register required)
  const [showWaveModal, setShowWaveModal] = React.useState(false);
  const [selectedWavePlan, setSelectedWavePlan] = React.useState<any>(null);

  // Quick 1-step Free Trial modal (no password, no login required)
  const [showQuickTrialModal, setShowQuickTrialModal] = React.useState(false);
  const [quickShopName, setQuickShopName] = React.useState('');
  const [quickSectorId, setQuickSectorId] = React.useState('sec_ecommerce');
  const [isActivatingTrial, setIsActivatingTrial] = React.useState(false);

  // Direct registration flow as in standard applications
  const handleOpenRegisterWithPlan = (planId: string = 'plan_mensuel_pro') => {
    setSelectedPlanForRegister(planId);
    setShowRegisterModal(true);
  };

  const handleOpenWaveModal = (plan: any) => {
    setSelectedWavePlan(plan);
    setShowWaveModal(true);
    handleDirectWavePayment(plan.id);
  };

  const handleOpenQuickTrial = (planId: string = 'plan_decouverte') => {
    setSelectedPlanForRegister(planId);
    setShowQuickTrialModal(true);
  };

  const handleConfirmQuickTrial = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsActivatingTrial(true);
    const shop = quickShopName.trim() || 'Ma Boutique SunuPost';
    const randId = Date.now().toString().slice(-6);
    try {
      await onCompleteRegistration({
        email: `boutique.${randId}@sunupost.sn`,
        firstName: shop.split(' ')[0] || 'Commerçant',
        lastName: shop.split(' ').slice(1).join(' ') || 'SunuPost',
        phone: '+221 77 000 00 00',
        businessName: shop,
        sectorId: quickSectorId || 'sec_ecommerce',
        locationId: 'loc_dakar_centre',
        neighborhood: 'Dakar',
        description: `Commerce et vente de ${shop}`,
        whatsappNumber: '+221 77 000 00 00',
        targetAudience: 'Clients locaux sur WhatsApp et réseaux sociaux',
        selectedPlanId: 'plan_decouverte'
      });
      setShowQuickTrialModal(false);
    } catch {
      onDirectLogin(`usr_${Date.now()}`);
      setShowQuickTrialModal(false);
    } finally {
      setIsActivatingTrial(false);
    }
  };

  const handlePaidPlanSuccess = async () => {
    const targetPlan = selectedWavePlan || PLANS[1];
    const randId = Date.now().toString().slice(-6);
    try {
      await onCompleteRegistration({
        email: `client.wave.${randId}@sunupost.sn`,
        firstName: 'Commerçant',
        lastName: 'Abonné Wave',
        phone: localStorage.getItem('sunupost_pending_payment_phone') || '+221 77 000 00 00',
        businessName: 'Ma Boutique Pro',
        sectorId: 'sec_ecommerce',
        locationId: 'loc_dakar_centre',
        neighborhood: 'Dakar',
        description: 'Abonnement officiel Wave SunuPost',
        whatsappNumber: localStorage.getItem('sunupost_pending_payment_phone') || '+221 77 000 00 00',
        targetAudience: 'Clients au Sénégal',
        selectedPlanId: targetPlan.id
      });
      setShowWaveModal(false);
    } catch {
      onDirectLogin(`usr_${Date.now()}`);
      setShowWaveModal(false);
    }
  };

  // Direct redirection to official Wave Sénégal payment page
  const handleDirectWavePayment = async (planId: string) => {
    const targetPlan = PLANS.find(p => p.id === planId) || PLANS[1];
    try {
      const data = await safeFetchJson('/api/payments/wave/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          provider: 'WAVE'
        })
      });
      const checkoutUrl = data?.data?.checkoutUrl || WAVE_PAYMENT_URL;
      const ref = data?.data?.reference || `WAVE-SN-${Date.now().toString().slice(-6)}`;

      try {
        localStorage.setItem('sunupost_pending_payment_ref', ref);
        localStorage.setItem('sunupost_pending_payment_plan', planId);
      } catch {}

      // Redirection immédiate multi-mécanismes vers le lien officiel Wave
      executeWaveRedirect(checkoutUrl);
    } catch {
      executeWaveRedirect(WAVE_PAYMENT_URL);
    }
  };

  const handleCompleteRegistrationWithRedirect = async (userData: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    password?: string;
    businessName: string;
    sectorId: string;
    locationId: string;
    neighborhood: string;
    description: string;
    whatsappNumber: string;
    targetAudience: string;
    selectedPlanId?: string;
    commercialCode?: string;
    editorialSchedule?: EditorialSchedule;
  }) => {
    try {
      await onCompleteRegistration(userData);
      setShowRegisterModal(false);
    } catch (err: any) {
      const errMsg = err?.message || '';
      if (err?.alreadyExists || errMsg.toLowerCase().includes('déjà') || errMsg.toLowerCase().includes('existe')) {
        setShowRegisterModal(false);
        const capturedId = userData.phone?.trim() || userData.email?.trim() || '';
        setLoginInitialIdentifier(capturedId);
        setLoginInfoMessage('Un compte existe déjà avec ces coordonnées. Veuillez saisir votre mot de passe pour vous connecter.');
        setShowLoginModal(true);
        return;
      }
      throw err;
    }
  };

  const handleSuccessfulLogin = (sessionData: any) => {
    if (sessionData && sessionData.user) {
      if (sessionData.user.role === 'ADMIN' || sessionData.isAdmin) {
        const adminSession = {
          token: sessionData.adminToken || ('adm_session_' + Date.now()),
          role: 'SUPER_ADMIN',
          adminId: sessionData.user.id,
          adminName: sessionData.user.name,
          email: sessionData.user.email,
          user: sessionData.user
        };
        if (typeof window !== 'undefined') {
          localStorage.setItem('sunupost_admin_session', JSON.stringify(adminSession));
          localStorage.setItem('sunupost_session_active', 'true');
          window.location.hash = '#admin';
        }
      } else {
        if (typeof window !== 'undefined') {
          localStorage.setItem('sunupost_session_active', 'true');
        }
        saveUserSession({
          user: sessionData.user,
          profile: sessionData.profile,
          subscription: sessionData.subscription,
          viewMode: 'app',
          activeTab: 'home'
        });
      }
      onDirectLogin(sessionData.user.id, sessionData);
    }
  };

  const demoExamples = [
    {
      sector: 'Restauration & Traiteur',
      place: 'Dakar Plateau & Médina',
      title: 'Plat du jour & Livraison Express',
      body: '« Thiéboudienne Penda Mbaye royale avec thiof frais ce midi ! Servi bien chaud avec bissap frais offert. Livraison express Plateau & Médina avant 13h. Commandez vite sur WhatsApp. »',
      cta: 'Envoyez THIEB au +221 77... pour réserver votre barquette',
      result: '18 commandes fermes en 45 minutes'
    },
    {
      sector: 'Salon de Coiffure & Beauté',
      place: 'Parcelles Assainies U25',
      title: 'Créneaux Tresses & Soins Vendredi',
      body: '« Préparez votre week-end en beauté ! Nos coiffeuses expertes sont prêtes : Knotless braids, tissages et soins profonds. 2 créneaux disponibles cet après-midi. »',
      cta: 'Cliquez pour bloquer votre heure par WhatsApp',
      result: 'Planning complet du week-end bouclé'
    },
    {
      sector: 'Prêt-à-Porter & Bazin',
      place: 'Médina Rue 22',
      title: 'Nouveaux Arrivages Bazin Getzner',
      body: '« Arrivage exclusif de Bazin riche teinté à la main. Couleurs éclatantes pour vos cérémonies et vendredis. Stock limité à 10 pièces par couleur ! »',
      cta: 'Écrivez-nous pour voir le catalogue complet avec prix',
      result: '24 demandes WhatsApp et 9 acomptes Wave reçus'
    }
  ];

  const faqs = [
    {
      q: 'Comment fonctionne l’inscription sur SunuPost ?',
      a: 'L’inscription qualifie votre commerce : acceptation de la charte de régularité commerciale, choix de votre secteur d’activité, zone géographique de vente, sélection de votre pack, acceptation des CGU et renseignement de vos coordonnées.'
    },
    {
      q: 'Comment s’effectue le paiement de l’abonnement ?',
      a: 'Le règlement s’effectue en Francs CFA (XOF) exclusivement par Wave via un lien direct et sécurisé. Aucun numéro de carte bancaire n’est requis. Vous ouvrez Wave en 1 clic pour valider votre abonnement.'
    },
    {
      q: 'À quelle fréquence reçois-je de nouvelles idées ?',
      a: 'Dans l’Essai Gratuit, vous disposez de 7 jours de test offerts avec 3 idées de bienvenue. Après 7 jours, l’essai gratuit est strictement terminé. Avec le Pack Mensuel Pro (4 900 FCFA/mois) ou Annuel VIP (39 000 FCFA/an), vous recevez 7 idées par semaine (quotidiennes) + l’accès complet aux packs d’événements saisonniers (Tabaski, Magal, Ramadan, Fin de mois) et à l’assistant closing WhatsApp.'
    },
    {
      q: 'Sur quels canaux puis-je publier ces textes ?',
      a: 'Les textes sont formatés avec appels à l’action pour les Statuts WhatsApp et Groupes de vente (canal n°1 au Sénégal), ainsi que pour Instagram, Facebook et TikTok.'
    },
    {
      q: 'SunuPost prend-il une commission sur mes ventes ?',
      a: 'Non, absolument 0% de commission. 100% de l’argent envoyé par vos clients sur votre Wave vous appartient.'
    },
    {
      q: 'Puis-je résilier à tout moment ?',
      a: 'Oui, le service est sans engagement de durée. Vous pouvez stopper ou renouveler votre formule selon vos besoins à chaque fin de cycle.'
    }
  ];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-[#c85b28] selection:text-white">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <LogoSP size="md" />
            <div>
              <div className="text-base sm:text-xl font-black tracking-tight text-slate-900 flex items-center gap-1.5">
                <span>
                  Sunu<span className="text-[#c85b28]">Post</span>
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 font-normal hidden md:block">
                Publications prêtes à poster pour commerçants
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              id="btn-nav-login"
              onClick={() => setShowLoginModal(true)}
              className="px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200"
            >
              Se connecter
            </button>

            <button
              id="btn-nav-register"
              onClick={() => handleOpenRegisterWithPlan('plan_mensuel_pro')}
              className="px-3 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-[#c85b28] hover:bg-[#b34e1e] text-white font-bold text-xs shadow-xs transition-all active:scale-95 flex items-center gap-1.5 sm:gap-2 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#f5b301] shrink-0" />
              <span>S'inscrire</span>
            </button>
          </div>
        </div>
      </header>

      {/* SECTION 1 : HERO PRÉSENTATION EN MOTION DESIGN ANIMÉ */}
      <section className="relative overflow-hidden pt-10 pb-16 sm:pt-20 sm:pb-28 bg-gradient-to-b from-white via-slate-50/80 to-slate-100/90 border-b border-slate-200">
        {/* Animated Background Motion Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            animate={{
              x: [0, 25, 0],
              y: [0, -25, 0],
              scale: [1, 1.08, 1]
            }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-200/35 blur-3xl"
          />
          <motion.div
            animate={{
              x: [0, -30, 0],
              y: [0, 30, 0],
              scale: [1, 1.12, 1]
            }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-amber-200/35 blur-3xl"
          />
          <motion.div
            animate={{
              x: [0, 20, 0],
              y: [0, 20, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
            className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-orange-200/30 blur-3xl"
          />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-6 sm:space-y-8">
          {/* Animated Header Badge */}
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-[#c85b28] text-xs font-black shadow-xs"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c85b28] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#c85b28]" />
            </span>
            <span>🇸🇳 Assistant commercial & publications pour le Sénégal</span>
          </motion.div>

          {/* Animated Main Title */}
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto"
          >
            Ne perdez plus 1 heure chaque matin à{' '}
            <span className="relative inline-block text-[#c85b28]">
              chercher quoi publier.
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.8, delay: 0.6, ease: 'easeOut' }}
                className="absolute -bottom-1 left-0 h-2 bg-[#f5b301]/40 rounded-full -z-10"
              />
            </span>
          </motion.h1>

          {/* Animated Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-sm sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed font-medium"
          >
            Recevez chaque semaine des <strong className="text-slate-900 font-bold">publications commerciales prêtes à l'emploi</strong>, calibrées pour votre métier et rédigées en Français avec touches en Wolof pour convertir vos statuts WhatsApp et réseaux en commandes fermes par Wave.
          </motion.p>

          {/* Animated Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md sm:max-w-none mx-auto"
          >
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: '0 10px 25px -5px rgba(200, 91, 40, 0.4)' }}
              whileTap={{ scale: 0.97 }}
              id="btn-hero-register"
              onClick={() => handleOpenQuickTrial('plan_decouverte')}
              className="w-full sm:w-auto px-7 sm:px-9 py-3.5 sm:py-4 rounded-2xl bg-[#c85b28] hover:bg-[#b34e1e] text-white font-black text-sm sm:text-base shadow-md flex items-center justify-center gap-2.5 transition-all cursor-pointer touch-target"
            >
              <span>Démarrer mon essai gratuit 7 jours</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              id="btn-hero-login"
              onClick={() => setShowLoginModal(true)}
              className="w-full sm:w-auto px-5 sm:px-7 py-3.5 sm:py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base border border-slate-300 flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs touch-target"
            >
              <Lock className="w-4 h-4 text-slate-500" />
              <span>J'ai déjà un compte</span>
            </motion.button>
          </motion.div>

          {/* Animated Guarantee Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-slate-600 font-semibold"
          >
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Paiement Direct Wave</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>0% de commission</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Sans engagement</span>
            </div>
          </motion.div>

          {/* MOTION DESIGN HERO SHOWCASE CARD (Interactive WhatsApp Commercial Simulation) */}
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-2xl mx-auto pt-6"
          >
            {/* Floating Floating Pill 1 : Heure de pointe WhatsApp */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute -top-1 -left-4 z-20 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-emerald-200 shadow-lg text-left items-center gap-2.5 text-xs font-bold text-slate-900"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-sm">
                ⏰
              </div>
              <div>
                <div className="text-[11px] font-black text-emerald-800">Rappel 08h30</div>
                <div className="text-[10px] text-slate-500">Heure de pointe Statut WhatsApp</div>
              </div>
            </motion.div>

            {/* Floating Pill 2 : Acompte Wave reçu */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="hidden sm:flex absolute -bottom-3 -right-4 z-20 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-sky-200 shadow-lg text-left items-center gap-2.5 text-xs font-bold text-slate-900"
            >
              <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-black text-sm">
                💸
              </div>
              <div>
                <div className="text-[11px] font-black text-sky-800">Acompte Wave Reçu</div>
                <div className="text-[10px] text-slate-500">15 000 FCFA • Commande validée</div>
              </div>
            </motion.div>

            {/* Main Mockup Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xl space-y-4 text-left relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-bold text-slate-400 ml-2 font-mono">
                    Publication WhatsApp du Jour • Calibrée Sénégal
                  </span>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Prête à poster
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-slate-900 flex items-center gap-1.5">
                    <span>👗 Mode & Prêt-à-porter</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-emerald-700 font-bold">Dakar, Médina</span>
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 font-mono">08h30 GMT</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                  « ✨ <strong className="text-slate-900 font-black">Arrivage bou yéss !</strong> Nos nouveaux ensembles en soie perlée sont enfin disponibles à la boutique. Tissu léger, finitions impeccables pour vos sorties et cérémonies du week-end. <br className="hidden sm:inline" />
                  📦 <em>Livraison express aujourd’hui à Dakar et envoi rapide dans toutes les régions.</em> »
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/60 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-slate-900 text-sm">18 500 FCFA</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-600 text-white font-bold">
                      Wave Accepté
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-800 font-bold flex items-center gap-1">
                    <span>📲 Cliquez ici pour commander sur WhatsApp</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Concrete Output Examples */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Exemples de Publications
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Des textes formulés pour déclencher l'achat
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Chaque texte est personnalisé avec votre quartier, vos prix et votre numéro de contact direct.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {demoExamples.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {item.sector}
                    </span>
                    <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {item.place}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>

                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed italic">
                    {item.body}
                  </div>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-slate-200">
                  <div className="text-[11px] font-semibold text-emerald-900 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                    <strong>Appel à l'action :</strong> {item.cta}
                  </div>
                  <div className="text-[11px] text-slate-600 font-bold flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Constat : {item.result}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center space-y-2">
            <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Méthodologie
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Comment fonctionne SunuPost ?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-2xs">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-base">Renseignez votre boutique</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Indiquez votre secteur (Mode, Restaurant, Salon, Électronique...), votre quartier et votre numéro WhatsApp commercial.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-2xs">
              <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-base">Recevez vos textes prêts</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Accédez à des idées ciblées avec appels à l'action précis, variantes Wolof et suggestions de visuels.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-2xs">
              <div className="w-9 h-9 rounded-xl bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-base">Postez et encaissez</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Copiez en 1 clic vers votre statut WhatsApp, concluez vos commandes par message et recevez vos paiements Wave/OM.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Carousel Section */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <TestimonialsSection />
        </div>
      </section>

      {/* Transparent Pricing Section */}
      <section className="py-16 bg-slate-50 border-b border-slate-200" id="pricing-section">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Tarification Transparente
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Des formules adaptées à chaque étape de votre croissance
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Règlement en Francs CFA (5 000 F / mois) directement et en toute sécurité via Wave Sénégal. Sans engagement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PLANS.map(plan => {
              const isPopular = plan.popular;
              return (
                <div
                  key={plan.id}
                  className={`bg-white border rounded-2xl p-6 flex flex-col justify-between space-y-6 transition-all ${
                    isPopular
                      ? 'border-[#c85b28] ring-2 ring-[#c85b28]/30 shadow-md'
                      : 'border-slate-200 shadow-2xs'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-900 text-lg">{plan.name}</h3>
                      {plan.badge && (
                        <span className="px-2 py-0.5 rounded-md bg-[#fef5f0] text-[#c85b28] border border-[#f4d4b8] text-[10px] font-bold">
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900">
                        {plan.priceXof === 0 ? '0' : plan.priceXof.toLocaleString('fr-FR')}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        FCFA / {plan.billingPeriod}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{plan.description}</p>

                    <div className="pt-2 space-y-2 border-t border-slate-100">
                      {plan.features.map((feat, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                          <Check className="w-4 h-4 text-[#257947] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {plan.priceXof > 0 ? (
                    <div className="space-y-2">
                      <button
                        type="button"
                        id={`btn-wave-direct-${plan.id}`}
                        onClick={() => handleOpenWaveModal(plan)}
                        className={`w-full py-3.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
                          isPopular
                            ? 'bg-[#1DC3F4] hover:bg-[#18aedb] text-slate-950 shadow-sky-500/20'
                            : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-emerald-700/20'
                        }`}
                      >
                        <WaveLogo size={18} variant="badge" />
                        <span>
                          {plan.id === 'plan_annuel_vip'
                            ? 'Payer l’offre annuelle Wave (39 900 F)'
                            : 'Payer avec Wave (4 900 F)'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <p className="text-[10px] text-center text-slate-500 font-medium">
                        Paiement direct Wave • Aucun mot de passe requis
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <button
                        type="button"
                        id={`btn-free-trial-${plan.id}`}
                        onClick={() => handleOpenQuickTrial(plan.id)}
                        className="w-full py-3.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer bg-slate-900 hover:bg-slate-800 text-white shadow-md shadow-slate-900/10"
                      >
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>Démarrer l'essai gratuit 7 jours</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <p className="text-[10px] text-center text-slate-500 font-medium">
                        Accès immédiat • 100% sans mot de passe
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Questions Fréquentes
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Toutes les réponses pour utiliser sereinement la plateforme.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-2xs"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left font-bold text-slate-900 text-xs sm:text-sm hover:bg-slate-100/70 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="text-slate-400 text-base ml-2">
                    {openFaq === idx ? '−' : '+'}
                  </span>
                </button>
                {openFaq === idx && (
                  <div className="px-4 sm:px-5 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-200 bg-white">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Prêt à professionnaliser la communication de votre boutique ?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Inscrivez-vous et recevez immédiatement vos publications commerciales prêtes à poster.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => handleOpenQuickTrial('plan_decouverte')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#c85b28] hover:bg-[#b34e1e] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer touch-target"
            >
              <Sparkles className="w-4 h-4 text-[#f5b301]" />
              <span>Démarrer mon essai gratuit 7 jours</span>
            </button>
            <button
              onClick={() => setShowLoginModal(true)}
              className="w-full sm:w-auto px-6 py-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-colors cursor-pointer touch-target"
            >
              <span>Se connecter</span>
            </button>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-200 bg-white py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Main Footer Row */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-600">
            <div className="flex flex-col sm:flex-row items-center gap-2.5 text-center sm:text-left">
              <LogoSP size="xs" variant="color" />
              <span className="font-medium">© 2026 SunuPost Sénégal • Plateforme d'assistance éditoriale et commerciale</span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Conforme Loi 2008-12 CDP Sénégal</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#1DC3F4]/10 text-sky-900 border border-sky-300">
                <WaveLogo size={14} variant="badge" />
                <span>Paiements Directs Wave Sénégal</span>
              </span>
            </div>
          </div>

          {/* Legal Compliance Navigation Row */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-center gap-y-2 gap-x-4 text-xs text-slate-600">
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="text-slate-700 hover:text-emerald-800 font-bold cursor-pointer transition underline-offset-2 hover:underline"
            >
              Politique de Confidentialité (CDP)
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => setShowTOSModal(true)}
              className="text-slate-700 hover:text-emerald-800 font-bold cursor-pointer transition underline-offset-2 hover:underline"
            >
              Conditions Générales (CGU / CGV)
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => setShowCookiePolicyModal(true)}
              className="text-slate-700 hover:text-emerald-800 font-bold cursor-pointer transition underline-offset-2 hover:underline"
            >
              Politique des Cookies
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => setShowRefundModal(true)}
              className="text-slate-700 hover:text-emerald-800 font-bold cursor-pointer transition underline-offset-2 hover:underline"
            >
              Politique de Remboursement
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => setShowLegalNoticeModal(true)}
              className="text-slate-700 hover:text-emerald-800 font-bold cursor-pointer transition underline-offset-2 hover:underline"
            >
              Mentions Légales
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.location.hash = '#admin';
                }
                onDirectLogin('admin');
              }}
              className="text-slate-500 hover:text-slate-800 font-medium text-[11px] cursor-pointer"
              title="Portail Super Administrateur"
            >
              Console Super Admin
            </button>
          </div>
        </div>
      </footer>

      {/* Legal Modals Suite */}
      <PrivacyPolicyModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />

      <TermsOfServiceModal
        isOpen={showTOSModal}
        onClose={() => setShowTOSModal(false)}
        onOpenPrivacy={() => {
          setShowTOSModal(false);
          setShowPrivacyModal(true);
        }}
        onOpenRefund={() => {
          setShowTOSModal(false);
          setShowRefundModal(true);
        }}
      />

      <CookiePolicyModal
        isOpen={showCookiePolicyModal}
        onClose={() => setShowCookiePolicyModal(false)}
      />

      <RefundPolicyModal
        isOpen={showRefundModal}
        onClose={() => setShowRefundModal(false)}
        onOpenTerms={() => {
          setShowRefundModal(false);
          setShowTOSModal(true);
        }}
      />

      <LegalNoticeModal
        isOpen={showLegalNoticeModal}
        onClose={() => setShowLegalNoticeModal(false)}
      />

      <CGUModal
        isOpen={showCGUModal}
        onClose={() => setShowCGUModal(false)}
      />

      <RegisterWizardModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        initialPlanId={selectedPlanForRegister}
        onSuccess={handleCompleteRegistrationWithRedirect}
        onSwitchToLogin={(identifier, message) => {
          setShowRegisterModal(false);
          setLoginInitialIdentifier(identifier || '');
          setLoginInfoMessage(message || '');
          setShowLoginModal(true);
        }}
      />

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          setLoginInitialIdentifier('');
          setLoginInfoMessage('');
        }}
        initialIdentifier={loginInitialIdentifier}
        infoMessage={loginInfoMessage}
        onSuccess={handleSuccessfulLogin}
        onSwitchToRegister={() => {
          setShowLoginModal(false);
          setLoginInitialIdentifier('');
          setLoginInfoMessage('');
          setShowRegisterModal(true);
        }}
      />

      {/* Direct Wave Payment Modal - accessible sans compte obligatoire */}
      <WavePaymentModal
        isOpen={showWaveModal}
        onClose={() => setShowWaveModal(false)}
        checkoutUrl={WAVE_PAYMENT_URL}
        planName={selectedWavePlan?.name || 'Pack Mensuel Pro'}
        amountXof={selectedWavePlan?.priceXof || 4900}
        onPaymentSuccess={handlePaidPlanSuccess}
      />

      {/* Quick 1-Step Free Trial Modal - 100% sans mot de passe */}
      {showQuickTrialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity"
            onClick={() => setShowQuickTrialModal(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10 p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-2xl border border-amber-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-lg">Essai Gratuit 7 Jours</h3>
                  <p className="text-xs text-slate-500">Accès immédiat • 100% sans mot de passe</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickTrialModal(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmQuickTrial} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nom de votre boutique ou activité
                </label>
                <input
                  type="text"
                  value={quickShopName}
                  onChange={e => setQuickShopName(e.target.value)}
                  placeholder="Ex : Dakar Fashion, Keur Yaay..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Secteur d'activité
                </label>
                <select
                  value={quickSectorId}
                  onChange={e => setQuickSectorId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-700 focus:outline-none bg-white"
                >
                  {SECTORS.map(sec => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-2.5 text-xs text-emerald-800">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>7 jours offerts sans engagement ni carte bancaire.</span>
              </div>

              <button
                type="submit"
                disabled={isActivatingTrial}
                className="w-full py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-md shadow-emerald-700/20 active:scale-98 disabled:opacity-50"
              >
                {isActivatingTrial ? (
                  <span>Activation en cours...</span>
                ) : (
                  <>
                    <span>Accéder immédiatement à mes idées de vente</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
