import React from 'react';
import { motion } from 'motion/react';
import {
  X,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Building2,
  MapPin,
  CreditCard,
  User as UserIcon,
  Store,
  Phone,
  Mail,
  Check,
  AlertCircle,
  Sparkles,
  ExternalLink,
  Clock,
  Smartphone,
  Award,
  HelpCircle,
  Lock,
  Tag,
  Share2,
  Calendar,
  CalendarDays,
  Target,
  Zap,
  RotateCcw
} from 'lucide-react';
import { SECTORS, LOCATIONS, PLANS } from '../../data/seedData';
import { LogoSP } from '../LogoSP';
import { PasswordInput } from '../PasswordInput';
import { safeFetchJson } from '../../utils/safeFetch';
import { EditorialSchedule, EditorialCalendarSlot } from '../../types';
import {
  getDefaultScheduleForSector,
  SENEGAL_DAYS,
  PEAK_HOURS_SENEGAL
} from '../../utils/editorialCalendarDefaults';
import { executeWaveRedirect, DEFAULT_WAVE_URL } from '../../utils/paymentRedirect';
import { WaveLogo, WAVE_PAYMENT_URL } from '../WaveLogo';

interface RegisterWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlanId?: string;
  onSuccess: (userData: {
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
    selectedPlanId: string;
    instagramUrl?: string;
    tiktokUrl?: string;
    facebookUrl?: string;
    commercialCode?: string;
    editorialSchedule?: EditorialSchedule;
  }) => Promise<void>;
  onSwitchToLogin: (initialIdentifier?: string, message?: string) => void;
}

export const RegisterWizardModal: React.FC<RegisterWizardModalProps> = ({
  isOpen,
  onClose,
  initialPlanId = 'plan_gratuit_7j',
  onSuccess,
  onSwitchToLogin
}) => {
  // Ordered flow:
  // Step 1: Inscription (Identifiants & Compte commerçant)
  // Step 2: Tunnel de qualification commerciale
  // Step 3: Mon Calendrier Éditorial Commercial (Jours & Heures de publication)
  // Step 4: Activation gratuite 7 jours OU Abonnement officiel & Passerelle SASPay
  const [step, setStep] = React.useState<1 | 2 | 3 | 4>(1);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  // --- Step 1: Inscription (Identifiants commerçant) ---
  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [phone, setPhone] = React.useState('+221 ');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [acceptedCharterAndTerms, setAcceptedCharterAndTerms] = React.useState(true);

  // --- Step 2: Tunnel de Qualification ---
  const [businessName, setBusinessName] = React.useState('');
  const [selectedSectorId, setSelectedSectorId] = React.useState('sec_ecommerce');
  const [specialityDetail, setSpecialityDetail] = React.useState('');
  const [selectedChannels, setSelectedChannels] = React.useState<string[]>([
    'Statuts WhatsApp',
    'Groupes WhatsApp',
    'TikTok'
  ]);
  const [primaryGoal, setPrimaryGoal] = React.useState(
    'Trouver de nouveaux clients et vendre dès le réveil sur WhatsApp'
  );
  const [selectedLocationId, setSelectedLocationId] = React.useState('loc_dakar_parcelles');
  const [neighborhood, setNeighborhood] = React.useState('');
  const [weeklySalesTarget, setWeeklySalesTarget] = React.useState('5 à 15 ventes / semaine');

  // --- Step 3: Calendrier Éditorial Commercial ---
  const [schedule, setSchedule] = React.useState<EditorialSchedule>(() =>
    getDefaultScheduleForSector('sec_mode', '', 'Votre Boutique')
  );
  const [selectedDayNumber, setSelectedDayNumber] = React.useState<number>(1);

  const handleApplyPreset = (preset: '4days' | '7days' | '3days') => {
    const updatedSlots = schedule.slots.map(s => {
      let enabled = false;
      if (preset === '7days') enabled = true;
      else if (preset === '4days') enabled = [1, 3, 5, 6].includes(s.dayNumber);
      else if (preset === '3days') enabled = [1, 5, 6].includes(s.dayNumber);
      return { ...s, enabled };
    });
    setSchedule(prev => ({
      ...prev,
      frequency: preset === '7days' ? 'intensif_7j' : preset === '4days' ? 'regulier_5j' : 'equilibre_3j',
      frequencyLabel: preset === '7days' ? 'Rythme Quotidien (7j/7)' : preset === '4days' ? 'Rythme Recommandé (4j/semaine)' : 'Rythme Essentiel (3j/semaine)',
      activeDaysCount: updatedSlots.filter(s => s.enabled).length,
      slots: updatedSlots,
      updatedAt: new Date().toISOString()
    }));
  };

  const handleToggleDay = (dayNum: number) => {
    const updatedSlots = schedule.slots.map(s => {
      if (s.dayNumber === dayNum) return { ...s, enabled: !s.enabled };
      return s;
    });
    const activeCount = updatedSlots.filter(s => s.enabled).length;
    setSchedule(prev => ({
      ...prev,
      activeDaysCount: activeCount,
      frequency: 'sur_mesure',
      frequencyLabel: `${activeCount} jour(s) de publication sélectionné(s)`,
      slots: updatedSlots,
      updatedAt: new Date().toISOString()
    }));
  };

  const handleUpdateSlotField = (dayNum: number, field: keyof EditorialCalendarSlot, value: any) => {
    const updatedSlots = schedule.slots.map(s => {
      if (s.dayNumber === dayNum) return { ...s, [field]: value };
      return s;
    });
    setSchedule(prev => ({
      ...prev,
      slots: updatedSlots,
      updatedAt: new Date().toISOString()
    }));
  };

  const handleToggleChannelForDay = (dayNum: number, channel: 'whatsapp' | 'instagram' | 'facebook' | 'tiktok') => {
    const targetSlot = schedule.slots.find(s => s.dayNumber === dayNum);
    if (!targetSlot) return;
    let updatedChannels = [...targetSlot.channels];
    if (updatedChannels.includes(channel)) {
      if (updatedChannels.length > 1) {
        updatedChannels = updatedChannels.filter(c => c !== channel);
      }
    } else {
      updatedChannels.push(channel);
    }
    handleUpdateSlotField(dayNum, 'channels', updatedChannels);
  };

  // --- Step 4: Activation Gratuite & Wave Sénégal ---
  const [selectedPlanId, setSelectedPlanId] = React.useState(initialPlanId || 'plan_gratuit_7j');
  const [waveRef, setWaveRef] = React.useState<string | null>(null);
  const [waveCheckoutUrl, setWaveCheckoutUrl] = React.useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = React.useState<
    'NOT_INITIATED' | 'AWAITING_PAYMENT' | 'PENDING_ADMIN' | 'APPROVED' | 'REJECTED'
  >('NOT_INITIATED');
  const [rejectionReason, setRejectionReason] = React.useState<string | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = React.useState(false);
  const pollIntervalRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (initialPlanId) {
      setSelectedPlanId(initialPlanId);
    }
  }, [initialPlanId]);

  React.useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const currentPlan = PLANS.find(p => p.id === selectedPlanId) || PLANS[1]; // default 4900

  const toggleChannel = (channel: string) => {
    if (selectedChannels.includes(channel)) {
      if (selectedChannels.length > 1) {
        setSelectedChannels(selectedChannels.filter(c => c !== channel));
      }
    } else {
      setSelectedChannels([...selectedChannels, channel]);
    }
  };

  // Proactive check if phone already has an account
  const checkIdentifierExists = async (val: string, type: 'phone' = 'phone') => {
    const clean = val.trim();
    if (!clean) return;
    if (clean.replace(/\D/g, '').length < 8) return;

    try {
      const data = await safeFetchJson('/api/auth/check-exists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: clean
        })
      });
      if (data.success && data.exists) {
        onSwitchToLogin(
          clean,
          `Un compte SunuPost existe déjà avec ce numéro (${clean}). Connectez-vous avec votre mot de passe pour accéder à votre espace.`
        );
      }
    } catch {
      // Ignorer l'erreur réseau ponctuelle
    }
  };

  // Validation Step 1: Inscription (Identifiants commerçant)
  const handleValidateStep1 = async () => {
    setErrorMessage(null);
    if (!firstName.trim()) {
      setErrorMessage('Veuillez renseigner votre prénom.');
      return;
    }
    if (!lastName.trim()) {
      setErrorMessage('Veuillez renseigner votre nom de famille.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 8) {
      setErrorMessage('Veuillez renseigner un numéro de téléphone valide (ex: +221 77 123 45 67).');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMessage('Le mot de passe doit comporter au moins 6 caractères.');
      return;
    }
    if (!acceptedCharterAndTerms) {
      setErrorMessage('Veuillez accepter les conditions d’utilisation et la charte de confidentialité.');
      return;
    }

    // Proactive check if phone number already exists
    setIsSubmitting(true);
    try {
      const checkData = await safeFetchJson('/api/auth/check-exists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone.trim()
        })
      });
      if (checkData.success && checkData.exists) {
        setIsSubmitting(false);
        // Redirection directe vers la page de connexion avec identifiant
        onSwitchToLogin(
          phone.trim(),
          "Vous avez déjà un compte SunuPost ! Connectez-vous avec vos identifiants pour accéder à votre espace."
        );
        return;
      }
    } catch {
      // Ignorer l'erreur réseau ponctuelle pour ne pas bloquer l'utilisateur
    } finally {
      setIsSubmitting(false);
    }

    // Pass to step 2 (Tunnel de qualification)
    setStep(2);
  };

  // Validation Step 2: Tunnel de qualification
  const handleValidateStep2 = () => {
    setErrorMessage(null);
    if (!businessName.trim()) {
      setErrorMessage('Veuillez indiquer le nom commercial de votre boutique ou activité.');
      return;
    }
    if (selectedChannels.length === 0) {
      setErrorMessage('Veuillez sélectionner au moins un canal de vente (ex: Statuts WhatsApp).');
      return;
    }

    // Adapt schedule to chosen sector and boutique name
    setSchedule(prev => {
      const defaultSec = getDefaultScheduleForSector(selectedSectorId, '', businessName.trim());
      return {
        ...defaultSec,
        slots: defaultSec.slots.map(s => ({
          ...s,
          channels: s.channels
        }))
      };
    });

    // Pass to step 3 (Calendrier Éditorial Commercial)
    setStep(3);
  };

  // Validation Step 3: Calendrier Éditorial
  const handleValidateStep3 = () => {
    const activeCount = schedule.slots.filter(s => s.enabled).length;
    if (activeCount === 0) {
      setErrorMessage('Veuillez activer au moins 1 jour de publication dans votre calendrier éditorial.');
      return;
    }
    setErrorMessage(null);
    setStep(4);
  };

  // Step 4 Action: Payer avec Wave Sénégal et rediriger directement
  const handlePayWithWave = async (targetPlanId?: string) => {
    const planIdToUse = targetPlanId || selectedPlanId;
    const planToUse = PLANS.find(p => p.id === planIdToUse) || currentPlan;
    if (targetPlanId) {
      setSelectedPlanId(targetPlanId);
    }
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const cleanDigits = phone.replace(/\D/g, '');
      const userPhoneVal = phone.trim();
      const userEmailVal = email.trim() || (cleanDigits ? `wa_${cleanDigits}@sunupost.sn` : '');

      // 1. Enregistrer le compte utilisateur sur le serveur avec son calendrier et mot de passe initial
      const regData = await safeFetchJson('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmailVal,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: userPhoneVal,
          password,
          businessName: businessName.trim(),
          sectorId: selectedSectorId,
          locationId: selectedLocationId,
          neighborhood: neighborhood.trim() || 'Dakar, Sénégal',
          description: specialityDetail.trim() || `${businessName} - Ventes et commandes`,
          whatsappNumber: userPhoneVal,
          targetAudience: `Canaux: ${selectedChannels.join(', ')} | Objectif: ${weeklySalesTarget}`,
          selectedPlanId: planToUse.id,
          editorialSchedule: schedule
        })
      });

      const registeredUser = regData?.data?.user;

      // 2. Créer le paiement Wave Sénégal
      const payData = await safeFetchJson('/api/payments/wave/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: planToUse.id,
          senderPhone: userPhoneVal,
          businessName: businessName.trim() || `${firstName} ${lastName}`,
          userId: registeredUser?.id,
          email: userEmailVal,
          provider: 'WAVE'
        })
      });

      const checkoutUrl = payData?.data?.checkoutUrl || DEFAULT_WAVE_URL;
      const ref = payData?.data?.reference || payData?.data?.payment?.reference || `WAVE-SN-${Date.now().toString().slice(-6)}`;

      setWaveRef(ref);
      setWaveCheckoutUrl(checkoutUrl);

      // Stocker les détails de paiement et utilisateur dans localStorage
      try {
        localStorage.setItem('sunupost_pending_payment_ref', ref);
        localStorage.setItem('sunupost_pending_payment_phone', userPhoneVal);
        localStorage.setItem('sunupost_pending_payment_plan', planToUse.id);
        if (registeredUser) {
          localStorage.setItem('sunupost_session_user', JSON.stringify(registeredUser));
        }
      } catch {}

      // Mettre à jour la session dans App
      if (registeredUser) {
        await onSuccess({
          email: userEmailVal,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: userPhoneVal,
          password,
          businessName: businessName.trim(),
          sectorId: selectedSectorId,
          locationId: selectedLocationId,
          neighborhood: neighborhood.trim() || 'Dakar, Sénégal',
          description: specialityDetail.trim() || `${businessName} - Ventes et commandes`,
          whatsappNumber: userPhoneVal,
          targetAudience: `Canaux: ${selectedChannels.join(', ')} | Objectif: ${weeklySalesTarget}`,
          selectedPlanId: planToUse.id,
          editorialSchedule: schedule
        });
      }

      // 3. Rediriger directement l'utilisateur vers le lien officiel Wave Sénégal
      setPaymentStatus('AWAITING_PAYMENT');
      executeWaveRedirect(checkoutUrl);

      // Si l'utilisateur a été créé, préparer la session
      if (registeredUser) {
        try {
          localStorage.setItem('sunupost_session_user', JSON.stringify(registeredUser));
        } catch {}
      }
    } catch (err: any) {
      console.error('Erreur préparation paiement Wave, redirection directe:', err);
      executeWaveRedirect(DEFAULT_WAVE_URL);
      setPaymentStatus('AWAITING_PAYMENT');
      setWaveCheckoutUrl(DEFAULT_WAVE_URL);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayWithSASPay = handlePayWithWave;

  // Step 4 Action: Payer avec Wave (Rouvrir le lien Wave)
  const handleInitiateWave = async () => {
    await handlePayWithWave();
  };
  const handleInitiateSASPay = handleInitiateWave;

  // Step 4 Action: Le client clique sur "J'ai validé mon paiement avec Wave"
  const handleClientPaidWave = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      let refToUse = waveRef;
      if (!refToUse) {
        const initData = await safeFetchJson('/api/payments/wave/create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            planId: currentPlan.id,
            senderPhone: phone.trim(),
            businessName: businessName.trim() || `${firstName} ${lastName}`,
            provider: 'WAVE'
          })
        });
        refToUse = initData?.data?.reference || `ref_wave_${Date.now()}`;
        setWaveRef(refToUse);
        if (initData?.data?.checkoutUrl) {
          setWaveCheckoutUrl(initData.data.checkoutUrl);
        }
      }

      const data = await safeFetchJson('/api/payments/wave/notify-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: refToUse,
          senderPhone: phone.trim()
        })
      });

      if (!data.success) {
        throw new Error(data?.error?.message || 'Erreur lors de la déclaration de votre paiement.');
      }

      setPaymentStatus('PENDING_ADMIN');

      // Polling automatique toutes les 3.5s pour vérifier l'approbation de l'administrateur
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = setInterval(async () => {
        try {
          const vData = await safeFetchJson(`/api/payments/wave/verify/${refToUse}`);
          if (vData.success) {
            if (vData.verified && vData.status === 'PAID') {
              clearInterval(pollIntervalRef.current);
              setPaymentStatus('APPROVED');
            } else if (vData.rejected || vData.status === 'FAILED') {
              clearInterval(pollIntervalRef.current);
              setPaymentStatus('REJECTED');
              setRejectionReason(vData.rejectionReason || "Paiement refusé par l'administrateur.");
            }
          }
        } catch {
          // ignore transient errors
        }
      }, 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur lors de la confirmation.');
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleClientPaidSASPay = handleClientPaidWave;

  // Vérifier le statut d'approbation manuellement
  const handleCheckStatusNow = async () => {
    if (!waveRef) return;
    setIsCheckingStatus(true);
    setErrorMessage(null);
    try {
      const vData = await safeFetchJson(`/api/payments/wave/verify/${waveRef}`);
      if (vData.success) {
        if (vData.verified && vData.status === 'PAID') {
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          setPaymentStatus('APPROVED');
        } else if (vData.rejected || vData.status === 'FAILED') {
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          setPaymentStatus('REJECTED');
          setRejectionReason(vData.rejectionReason || "Paiement refusé par l'administrateur.");
        } else {
          setErrorMessage("Votre paiement Wave est en cours de vérification par l'administrateur.");
        }
      }
    } catch {
      setErrorMessage("Impossible de vérifier le statut pour le moment. Veuillez réessayer dans un instant.");
    } finally {
      setIsCheckingStatus(false);
    }
  };

  // Step 4 Finalization: Accéder à la plateforme (essai gratuit direct ou après approbation paiement)
  const handleFinalAccess = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const cleanDigits = phone.replace(/\D/g, '');
      const userPhoneVal = phone.trim();
      const userEmailVal = email.trim() || (cleanDigits ? `wa_${cleanDigits}@sunupost.sn` : '');

      const planToRegister = (selectedPlanId === 'plan_gratuit_7j' || selectedPlanId === 'free' || !selectedPlanId)
        ? 'plan_decouverte'
        : selectedPlanId;

      await onSuccess({
        email: userEmailVal,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: userPhoneVal,
        password,
        businessName: businessName.trim(),
        sectorId: selectedSectorId,
        locationId: selectedLocationId,
        neighborhood: neighborhood.trim() || 'Dakar, Sénégal',
        description: specialityDetail.trim() || `${businessName} - Ventes et commandes`,
        whatsappNumber: userPhoneVal,
        targetAudience: `Canaux: ${selectedChannels.join(', ')} | Objectif: ${weeklySalesTarget}`,
        selectedPlanId: planToRegister,
        editorialSchedule: schedule
      });
      onClose();
    } catch (err: any) {
      const msg = err?.message || '';
      if (err?.alreadyExists || msg.toLowerCase().includes('déjà') || msg.toLowerCase().includes('existe')) {
        onClose();
        onSwitchToLogin(
          phone.trim(),
          'Un compte existe déjà avec ce numéro de téléphone. Connectez-vous avec votre mot de passe pour accéder à votre espace.'
        );
        return;
      }
      setErrorMessage(msg || 'Erreur lors de l’ouverture de votre espace.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="register-wizard-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        id="register-wizard-modal"
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6"
      >
        {/* En-tête avec logo très petit et progression */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 shrink-0 rounded-lg overflow-hidden flex items-center justify-center bg-slate-800 border border-slate-700 p-1">
              <LogoSP size="xs" className="max-w-[24px] max-h-[24px] object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base tracking-tight text-white">Rejoindre SunuPost</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-700 text-white">
                  Étape {step} sur 4
                </span>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {step === 3 ? 'Rythme Éditorial' : 'Activation Gratuite 7 jours'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {step === 1 && "Inscription & Coordonnées du commerçant"}
                {step === 2 && "Tunnel de qualification commerciale"}
                {step === 3 && "Mon Calendrier Éditorial Commercial"}
                {step === 4 && "Abonnement officiel & Activation"}
              </p>
            </div>
          </div>
          <button
            type="button"
            id="btn-close-register-wizard"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barre de progression visuelle */}
        <div className="w-full bg-slate-100 h-1.5 flex">
          <div
            className={`h-full transition-all duration-300 bg-emerald-700 ${
              step === 1 ? 'w-1/4' : step === 2 ? 'w-2/4' : step === 3 ? 'w-3/4' : 'w-full'
            }`}
          />
        </div>

        {/* Corps du modal */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[78vh] overflow-y-auto">
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3 animate-in fade-in">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </div>
          )}

          {/* ============================================================ */}
          {/* ÉTAPE 1 : INSCRIPTION EN MOTION DESIGN ANIMÉ                 */}
          {/* ============================================================ */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60 inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    <span>1. Inscription officielle</span>
                  </span>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    ✨ 7 jours d'essai offerts
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Créez vos identifiants commerçant
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Renseignez vos coordonnées exactes pour sécuriser l'accès à vos publications et à votre assistance WhatsApp.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Prénom <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      id="reg-first-name"
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      placeholder="Ex: Awa, Moussa, Fatou"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nom de famille <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      id="reg-last-name"
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      placeholder="Ex: Diop, Ndiaye, Fall"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Numéro de téléphone WhatsApp (+221) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    id="reg-phone"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    onBlur={() => checkIdentifierExists(phone, 'phone')}
                    placeholder="+221 77 000 00 00"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none font-mono"
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Wave Sénégal, Orange Money ou Free Money • Sert d'identifiant pour vous connecter
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Adresse email <span className="text-slate-400 font-normal">(Optionnel pour vous connecter)</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    id="reg-email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="nom@exemple.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mot de passe sécurisé <span className="text-rose-500">*</span>
                </label>
                <PasswordInput
                  id="reg-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="6 caractères minimum"
                  className="w-full py-2.5 text-sm"
                />
              </div>

              {/* Charte & Conditions */}
              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-600">
                  <input
                    type="checkbox"
                    id="reg-accept-terms"
                    checked={acceptedCharterAndTerms}
                    onChange={e => setAcceptedCharterAndTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600 w-4 h-4"
                  />
                  <span>
                    J'accepte la Charte d'engagement commercial SunuPost et les Conditions Générales d'Utilisation des commerçants du Sénégal.
                  </span>
                </label>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onSwitchToLogin(phone.replace(/\D/g, '').length >= 8 ? phone.trim() : undefined)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer underline"
                >
                  Déjà un compte ? Se connecter
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  id="btn-submit-step-1"
                  onClick={handleValidateStep1}
                  disabled={isSubmitting}
                  className="py-3 px-6 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md shadow-emerald-700/20 flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Vérification du compte...</span>
                  ) : (
                    <>
                      <span>Passer au tunnel de qualification</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* ============================================================ */}
          {/* ÉTAPE 2 : LE TUNNEL DE QUALIFICATION (APRÈS L'INSCRIPTION)    */}
          {/* ============================================================ */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
                  2. Tunnel de qualification commerciale
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Personnalisez vos contenus vendeurs
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Ces informations permettent à notre moteur éditorial de calibrer vos textes et visuels exactement selon vos produits et votre clientèle au Sénégal.
                </p>
              </div>

              {/* Q1: Nom de la boutique & Secteur */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-800">
                  1. Nom de votre boutique ou marque <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    id="qualif-business-name"
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    placeholder="Ex: Awa Bazin Élégance, Dakar Tech Store, Chez Mère Fatou"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <label className="block text-xs font-bold text-slate-800 pt-2">
                  2. Secteur d'activité principal <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SECTORS.map(sec => {
                    const isSelected = selectedSectorId === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setSelectedSectorId(sec.id)}
                        className={`p-3 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'border-emerald-700 bg-emerald-50/70 text-emerald-950 ring-1 ring-emerald-700'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <span className="font-bold text-xs">{sec.name}</span>
                        <span className="text-[10px] text-slate-500 mt-1 line-clamp-1">{sec.description}</span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Précision sur vos produits vedettes (Optionnel)
                    </label>
                    <span className="text-[10px] text-slate-400">Cliquez pour choisir votre spécialité</span>
                  </div>
                  <input
                    type="text"
                    value={specialityDetail}
                    onChange={e => setSpecialityDetail(e.target.value)}
                    placeholder="Ex: Robes de soirée chic, Parures plaqué or, Montres de luxe, Gadgets maison..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                  {/* Suggestions adaptées pour bien différencier robes, bijoux, e-commerce */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(selectedSectorId === 'sec_mode'
                      ? ['Robes de soirée chic', 'Bazin riche Getzner', 'Tailleurs prêt-à-porter', 'Ensembles & Djellabas', 'Robes de cérémonie']
                      : selectedSectorId === 'sec_bijoux'
                      ? ['Parures de mariage or', 'Montres chronographes luxe', 'Alliances & Bagues fiançailles', 'Bracelets & Colliers plaqué or', 'Coffrets cadeaux']
                      : selectedSectorId === 'sec_ecommerce'
                      ? ['Gadgets & Accessoires utiles', 'High-Tech & Téléphonie', 'Électroménager & Cuisine', 'Parfums & Cosmétiques', 'Boutique en ligne multi-produits']
                      : ['Plats du jour & Thiéb', 'Tresses & Perruques', 'Gâteaux d’anniversaire', 'Accessoires tendance']
                    ).map(suggestion => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setSpecialityDetail(suggestion)}
                        className={`text-[10px] px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                          specialityDetail === suggestion
                            ? 'bg-emerald-700 text-white border-emerald-700 font-bold'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-300'
                        }`}
                      >
                        + {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Q2: Canaux de vente */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-800">
                  3. Quels canaux utilisez-vous actuellement pour vendre au Sénégal ? <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    'Statuts WhatsApp',
                    'Groupes WhatsApp',
                    'Instagram',
                    'TikTok',
                    'Facebook',
                    'Boutique physique'
                  ].map(channel => {
                    const active = selectedChannels.includes(channel);
                    return (
                      <button
                        key={channel}
                        type="button"
                        onClick={() => toggleChannel(channel)}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer transition ${
                          active
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-bold'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span>{channel}</span>
                        {active && <Check className="w-3.5 h-3.5 text-emerald-700" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Q3: Défi commercial */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-800">
                  4. Quel est votre défi commercial numéro 1 chaque matin ?
                </label>
                <div className="space-y-1.5">
                  {[
                    'Trouver de nouveaux clients et vendre dès le réveil sur WhatsApp',
                    'Relancer les personnes qui ont demandé le prix sans commander',
                    'Avoir des accroches captivantes en Wolof et Français sans passer 1 heure à rédiger',
                    'Créer des visuels professionnels sans graphiste'
                  ].map(g => (
                    <label
                      key={g}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                        primaryGoal === g
                          ? 'border-emerald-700 bg-emerald-50/70 text-emerald-950 font-semibold'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="goal"
                        checked={primaryGoal === g}
                        onChange={() => setPrimaryGoal(g)}
                        className="mt-0.5 text-emerald-700 focus:ring-emerald-600 w-3.5 h-3.5"
                      />
                      <span>{g}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Q4: Zone géographique & Objectif */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    5. Zone géographique de livraison
                  </label>
                  <select
                    value={selectedLocationId}
                    onChange={e => setSelectedLocationId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    {LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.region})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Quartier ou Ville
                  </label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={e => setNeighborhood(e.target.value)}
                    placeholder="Ex: Médina, Parcelles, Thiès..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Retour</span>
                </button>
                <button
                  type="button"
                  id="btn-submit-step-2"
                  onClick={handleValidateStep2}
                  className="py-3 px-6 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-bold text-sm shadow-md shadow-emerald-700/20 flex items-center gap-2 transition cursor-pointer"
                >
                  <span>Valider & Configurer mon calendrier</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* ÉTAPE 3 : CALENDRIER ÉDITORIAL COMMERCIAL                   */}
          {/* ============================================================ */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in">
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
                  3. Calendrier Éditorial Commercial
                </span>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Définissez votre rythme de publication
                  </h2>
                  <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                    {schedule.slots.filter(s => s.enabled).length} jours actifs
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500">
                  SunuPost adaptera directement vos textes vendeurs, rappels d'heures de pointe et visuels selon votre calendrier.
                </p>
              </div>

              {/* Presets rapides */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Choisissez un rythme prêt à l'emploi ou personnalisez</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('4days')}
                    className="p-3 rounded-2xl border text-left transition cursor-pointer bg-emerald-50/70 hover:bg-emerald-50 border-emerald-300 group shadow-xs"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-emerald-950">Rythme Recommandé</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white">Top Ventes</span>
                    </div>
                    <p className="text-[11px] text-emerald-800 leading-tight">
                      <strong>4 jours :</strong> Lundi, Mercredi, Vendredi (Al Jumaa) & Samedi
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyPreset('7days')}
                    className="p-3 rounded-2xl border text-left transition cursor-pointer bg-white hover:bg-slate-50 border-slate-200"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">Rythme Quotidien Pro</span>
                      <span className="text-[10px] font-bold text-slate-500">7j / 7</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-tight">
                      Présence continue et ventes matinales chaque jour
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyPreset('3days')}
                    className="p-3 rounded-2xl border text-left transition cursor-pointer bg-white hover:bg-slate-50 border-slate-200"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">Rythme Essentiel</span>
                      <span className="text-[10px] font-bold text-slate-500">3j / semaine</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-tight">
                      Lundi, Vendredi (Al Jumaa) et Samedi Shopping
                    </p>
                  </button>
                </div>
              </div>

              {/* Ruban interactif des 7 jours */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Activez ou désactivez les jours souhaités
                </label>
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {schedule.slots.map(slot => {
                    const isSelected = selectedDayNumber === slot.dayNumber;
                    return (
                      <div key={slot.id} className="flex flex-col items-center">
                        <button
                          type="button"
                          onClick={() => setSelectedDayNumber(slot.dayNumber)}
                          className={`w-full py-2.5 px-1 sm:px-2 rounded-2xl text-center border transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                            isSelected
                              ? 'border-emerald-700 ring-2 ring-emerald-500/20 bg-emerald-50/70 shadow-xs'
                              : slot.enabled
                              ? 'border-slate-300 bg-white hover:border-slate-400'
                              : 'border-slate-200 bg-slate-100/60 opacity-60 hover:opacity-80'
                          }`}
                        >
                          <span className={`text-[11px] sm:text-xs font-bold ${isSelected ? 'text-emerald-900' : slot.enabled ? 'text-slate-900' : 'text-slate-400'}`}>
                            {slot.dayNameFr.slice(0, 3)}
                          </span>
                          <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${slot.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}>
                            {slot.enabled ? slot.timeSlot : 'Off'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleDay(slot.dayNumber)}
                          className="mt-1 text-[10px] text-slate-500 hover:text-emerald-800 font-semibold cursor-pointer underline decoration-dotted"
                        >
                          {slot.enabled ? 'Désactiver' : 'Activer'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Détail du jour sélectionné */}
              {(() => {
                const currentSlot = schedule.slots.find(s => s.dayNumber === selectedDayNumber) || schedule.slots[0];
                return (
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                          {currentSlot.dayNameFr.slice(0, 2)}
                        </span>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">
                            Configuration de {currentSlot.dayNameFr}
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            {currentSlot.enabled ? 'Journée active dans votre calendrier' : 'Journée actuellement en pause'}
                          </p>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={currentSlot.enabled}
                          onChange={() => handleToggleDay(currentSlot.dayNumber)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-700"></div>
                      </label>
                    </div>

                    {currentSlot.enabled ? (
                      <div className="space-y-4 animate-in fade-in">
                        {/* Heure de publication et boutons rapides */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Heure de publication recommandée</span>
                            </label>
                            <input
                              type="time"
                              value={currentSlot.timeSlot}
                              onChange={e => handleUpdateSlotField(currentSlot.dayNumber, 'timeSlot', e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 outline-hidden focus:ring-2 focus:ring-emerald-500"
                            />
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {PEAK_HOURS_SENEGAL.map(peak => (
                                <button
                                  key={peak.time}
                                  type="button"
                                  onClick={() => handleUpdateSlotField(currentSlot.dayNumber, 'timeSlot', peak.time)}
                                  className={`text-[10px] font-semibold px-2 py-1 rounded-lg border transition cursor-pointer ${
                                    currentSlot.timeSlot === peak.time
                                      ? 'bg-emerald-700 text-white border-emerald-700'
                                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  {peak.time}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Objectif commercial */}
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                              <Target className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Objectif commercial du jour</span>
                            </label>
                            <select
                              value={currentSlot.objective}
                              onChange={e => handleUpdateSlotField(currentSlot.dayNumber, 'objective', e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 outline-hidden focus:ring-2 focus:ring-emerald-500"
                            >
                              <option value="vente_directe">🎯 Vente Directe & Commandes</option>
                              <option value="urgence_promo">⚡ Urgence & Promo Flash 24h</option>
                              <option value="notoriete">✨ Notoriété & Présentation Qualité</option>
                              <option value="engagement">💬 Engagement, Question & Sondage</option>
                              <option value="fidelisation">⭐ Preuve Sociale & Avis Clients</option>
                            </select>
                            <p className="text-[11px] text-slate-500 mt-1">
                              Les appels à l'action seront calibrés pour cet objectif.
                            </p>
                          </div>
                        </div>

                        {/* Thématique */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                            Thématique & Accroche suggérée pour ce jour
                          </label>
                          <input
                            type="text"
                            value={currentSlot.theme}
                            onChange={e => handleUpdateSlotField(currentSlot.dayNumber, 'theme', e.target.value)}
                            placeholder="Ex: Nouveauté de la semaine, Spécial Al Jumaa, Promo Flash..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-900 outline-hidden focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        {/* Canaux */}
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Canaux de diffusion pour {currentSlot.dayNameFr}</span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {[
                              { key: 'whatsapp', label: 'Statut WhatsApp' },
                              { key: 'instagram', label: 'Instagram' },
                              { key: 'facebook', label: 'Facebook' },
                              { key: 'tiktok', label: 'TikTok' }
                            ].map(ch => {
                              const isChecked = currentSlot.channels.includes(ch.key as any);
                              return (
                                <button
                                  key={ch.key}
                                  type="button"
                                  onClick={() => handleToggleChannelForDay(currentSlot.dayNumber, ch.key as any)}
                                  className={`p-2 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                                    isChecked
                                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  <span className="text-[11px] font-bold">{ch.label}</span>
                                  {isChecked && <Check className="w-3.5 h-3.5 text-white" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-6 text-center text-xs text-slate-500 space-y-2">
                        <p>Ce jour est désactivé. Vous ne recevrez pas de rappel pour {currentSlot.dayNameFr}.</p>
                        <button
                          type="button"
                          onClick={() => handleToggleDay(currentSlot.dayNumber)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                        >
                          Activer {currentSlot.dayNameFr}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Événements culturels */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-amber-950">
                      Adaptation automatique aux événements culturels & commerciaux du Sénégal
                    </p>
                    <input
                      type="checkbox"
                      checked={schedule.culturalEventsEnabled}
                      onChange={e => setSchedule(prev => ({ ...prev, culturalEventsEnabled: e.target.checked }))}
                      className="rounded text-emerald-700 focus:ring-emerald-500 h-4 w-4"
                    />
                  </div>
                  <p className="text-amber-900/90 leading-relaxed text-[11px]">
                    Vendredi adapté en <strong>Spécial Al Jumaa</strong>, fins de mois (salaires), Magal, Gamou, Tabaski et Korité.
                  </p>
                </div>
              </div>

              {/* Navigation étape 3 */}
              <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Retour</span>
                </button>
                <button
                  type="button"
                  id="btn-submit-step-3"
                  onClick={handleValidateStep3}
                  className="py-3 px-6 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-bold text-sm shadow-md shadow-emerald-700/20 flex items-center gap-2 transition cursor-pointer"
                >
                  <span>Valider mon calendrier & Choisir ma formule</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* ÉTAPE 4 : ACTIVATION GRATUITE EN HAUT & PASSERELLE SASPAY   */}
          {/* ============================================================ */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
                  4. Abonnement & Passerelle SASPay
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Activez votre pack officiel SunuPost
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Sélectionnez votre formule. Vous pouvez activer gratuitement l'essai 7 jours ou régler votre pack officiel via SASPay (validation préalable obligatoire par l'administrateur).
                </p>
              </div>

              {/* OPTION 1 : ACTIVATION GRATUITE EN HAUT */}
              <div
                id="card-activation-gratuite"
                onClick={() => {
                  setSelectedPlanId('plan_gratuit_7j');
                  setPaymentStatus('NOT_INITIATED');
                }}
                className={`p-5 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                  selectedPlanId === 'plan_gratuit_7j'
                    ? 'border-emerald-700 bg-emerald-50/70 shadow-md ring-1 ring-emerald-700'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-700 text-white">
                        Offre Recommandée
                      </span>
                      <span className="text-xs font-black uppercase text-slate-900">
                        Activation Gratuite (Essai 7 jours)
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 pt-1">
                      <span className="text-2xl sm:text-3xl font-black text-slate-900">0</span>
                      <span className="text-xs font-bold text-slate-500">FCFA — 100% offert, sans carte bancaire</span>
                    </div>
                    <p className="text-xs text-slate-600 pt-1 leading-relaxed">
                      Testez immédiatement SunuPost sans aucun engagement. Générez vos accroches en Wolof et visuels de vente pour vos statuts WhatsApp dès aujourd'hui.
                    </p>
                    <ul className="text-[11px] text-slate-600 space-y-1 pt-2">
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>Accès complet de test pendant 7 jours</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>Génération d'idées de publications et accroches WhatsApp</span>
                      </li>
                    </ul>
                  </div>
                  <div className="shrink-0 mt-1">
                    {selectedPlanId === 'plan_gratuit_7j' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                    )}
                  </div>
                </div>

                {selectedPlanId === 'plan_gratuit_7j' && (
                  <div className="mt-4 pt-3 border-t border-emerald-200/80">
                    <button
                      type="button"
                      id="btn-activate-free-plan"
                      onClick={handleFinalAccess}
                      disabled={isSubmitting}
                      className="w-full py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-black text-sm shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Activer mon compte gratuitement</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Séparateur pour les packs payants */}
              <div className="flex items-center gap-3 pt-2">
                <div className="h-px bg-slate-200 flex-1" />
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Ou choisissez un pack officiel avec Wave Sénégal
                </span>
                <div className="h-px bg-slate-200 flex-1" />
              </div>

              {/* Grille des packs payants (Mensuel 4900 vs Annuel 39900) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* PACK MENSUEL PRO : 4 900 FCFA */}
                <div
                  id="card-pack-mensuel-pro"
                  onClick={() => {
                    setSelectedPlanId('plan_mensuel_pro');
                    setPaymentStatus('NOT_INITIATED');
                  }}
                  className={`p-5 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                    selectedPlanId === 'plan_mensuel_pro'
                      ? 'border-[#1DC3F4] bg-sky-50/50 shadow-md ring-1 ring-[#1DC3F4]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-slate-600">Pack Mensuel Pro</span>
                      {selectedPlanId === 'plan_mensuel_pro' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#1DC3F4]" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                      )}
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-slate-900">4 900</span>
                      <span className="text-xs font-bold text-slate-500">FCFA / mois</span>
                    </div>
                    <ul className="text-[11px] text-slate-600 space-y-1 pt-2">
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700" /> 7 publications / semaine
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700" /> Accroches Wolof & Français
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700" /> Visuels optimisés statuts WhatsApp
                      </li>
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      id="btn-select-pay-mensuel"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePayWithWave('plan_mensuel_pro');
                      }}
                      disabled={isSubmitting}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#1DC3F4] hover:bg-[#18aedb] text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
                    >
                      <WaveLogo size="sm" variant="badge" />
                      <span>Choisir offre mensuelle (Wave)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* PACK ANNUEL VIP : 39 900 FCFA */}
                <div
                  id="card-pack-annuel-vip"
                  onClick={() => {
                    setSelectedPlanId('plan_annuel_vip');
                    setPaymentStatus('NOT_INITIATED');
                  }}
                  className={`p-5 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                    selectedPlanId === 'plan_annuel_vip'
                      ? 'border-amber-500 bg-amber-50/50 shadow-md ring-1 ring-amber-500'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="absolute top-2.5 right-2.5 bg-amber-500 text-slate-950 font-black text-[9px] uppercase px-2 py-0.5 rounded-full shadow-xs">
                    Économie 18 900 F
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-slate-900">Pack Annuel VIP</span>
                      {selectedPlanId === 'plan_annuel_vip' ? (
                        <CheckCircle2 className="w-4 h-4 text-amber-600" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                      )}
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-slate-900">39 900</span>
                      <span className="text-xs font-bold text-slate-500">FCFA / an</span>
                    </div>
                    <ul className="text-[11px] text-slate-600 space-y-1 pt-2">
                      <li className="flex items-center gap-1.5 font-semibold text-emerald-950">
                        <Check className="w-3.5 h-3.5 text-emerald-700" /> 14 publications / semaine
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700" /> Assistance commerciale prioritaire
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700" /> Accès Musée & événements officiels
                      </li>
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      id="btn-select-pay-annuel"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePayWithWave('plan_annuel_vip');
                      }}
                      disabled={isSubmitting}
                      className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
                    >
                      <WaveLogo size="sm" variant="badge" />
                      <span>Payer 39 900 F avec Wave</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION SASPAY ET STATUT DE VALIDATION PAR L'ADMINISTRATEUR (UNIQUEMENT SI PLAN PAYANT) */}
              {selectedPlanId !== 'plan_gratuit_7j' && (
                <div className="p-5 rounded-2xl bg-sky-50/50 border border-sky-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <WaveLogo size="sm" variant="badge" />
                      <div>
                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight">
                          Paiement Wave Sénégal
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Montant à régler : <span className="font-bold text-slate-900">{currentPlan.priceXof.toLocaleString('fr-FR')} FCFA</span> ({currentPlan.name})
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-[#1DC3F4]/20 text-sky-950">
                      Wave Officiel
                    </span>
                  </div>

                  {/* État 1: Paiement non initié ou attente d'ouverture */}
                  {paymentStatus === 'NOT_INITIATED' && (
                    <div className="space-y-3 pt-2">
                      <button
                        type="button"
                        id="btn-direct-payment-flow"
                        onClick={() => handlePayWithWave(selectedPlanId)}
                        disabled={isSubmitting}
                        className="w-full py-3.5 px-4 rounded-2xl bg-[#1DC3F4] hover:bg-[#18aedb] active:scale-98 text-slate-950 font-black text-sm shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 border border-sky-300"
                      >
                        <WaveLogo size="sm" variant="icon" />
                        <span>
                          {isSubmitting
                            ? 'Ouverture Wave en cours...'
                            : `Payer avec Wave Sénégal — ${currentPlan.priceXof.toLocaleString('fr-FR')} FCFA`}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-950" />
                      </button>

                      <p className="text-[11px] text-center text-slate-500">
                        Lien officiel Wave direct. Après votre règlement, l'administrateur valide votre abonnement.
                      </p>
                    </div>
                  )}

                  {/* État 2: Le lien Wave a été ouvert, le client déclare son paiement */}
                  {paymentStatus === 'AWAITING_PAYMENT' && (
                    <div className="space-y-3 pt-2">
                      <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 text-xs flex items-start gap-2.5">
                        <Clock className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Page de paiement Wave Sénégal ouverte.</p>
                          <p className="text-[11px] text-sky-900 mt-0.5">
                            Effectuez votre transfert sur Wave, puis cliquez sur le bouton ci-dessous pour informer l'administrateur.
                          </p>
                        </div>
                      </div>

                      {waveCheckoutUrl && (
                        <div className="text-center">
                          <a
                            href={waveCheckoutUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-sky-700 hover:text-sky-900 font-bold underline cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Rouvrir la page de paiement Wave Sénégal</span>
                          </a>
                        </div>
                      )}

                      <button
                        type="button"
                        id="btn-confirm-wave-paid"
                        onClick={handleClientPaidWave}
                        disabled={isSubmitting}
                        className="w-full py-3.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-98 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>J'ai validé mon paiement avec Wave</span>
                      </button>

                      {/* Notifier l'administrateur directement sur WhatsApp */}
                      <a
                        href={`https://wa.me/221776064596?text=${encodeURIComponent(
                          `Bonjour Administrateur SunuPost, je viens d'effectuer mon paiement Wave Sénégal de ${currentPlan.priceXof.toLocaleString('fr-FR')} FCFA pour ma boutique ${businessName || firstName}. Mon numéro : ${phone}. Réf : ${waveRef || 'Wave Direct'}. Merci de valider mon accès.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Informer l'administrateur sur WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleFinalAccess}
                        disabled={isSubmitting}
                        className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <span>Accéder en mode temporaire (Mode payant en attente de validation) →</span>
                      </button>
                    </div>
                  )}

                  {/* État 3: En attente de validation par l'administrateur */}
                  {paymentStatus === 'PENDING_ADMIN' && (
                    <div className="space-y-4 pt-2">
                      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-2.5">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-amber-700 shrink-0 animate-spin" />
                          <span className="font-black text-sm text-amber-900">
                            Paiement Wave transmis — En cours de validation par l'administrateur
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-900 leading-relaxed">
                          Votre demande pour le <strong className="font-bold">({currentPlan?.name || 'Pack Mensuel Pro'})</strong> a été enregistrée. L'administrateur SunuPost vérifie la réception de votre virement Wave pour activer votre formule définitive.
                        </p>
                        <p className="text-[11px] text-amber-900 leading-relaxed bg-white/70 p-2.5 rounded-xl border border-amber-200">
                          ⚡ <strong className="font-bold">Accès Immédiat 24h Débloqué :</strong> Vous pouvez commencer à utiliser SunuPost dès maintenant pendant que l'administrateur effectue la validation !
                        </p>
                        {waveRef && (
                          <p className="text-[10px] font-mono text-amber-800 pt-1">
                            Référence transaction : <strong>{waveRef}</strong>
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        id="btn-access-temporary-free-mode"
                        onClick={handleFinalAccess}
                        disabled={isSubmitting}
                        className="w-full py-3.5 px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-black text-sm shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Entrer directement sur la plateforme →</span>
                      </button>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <button
                          type="button"
                          onClick={handleCheckStatusNow}
                          disabled={isCheckingStatus}
                          className="py-2 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Clock className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                          <span>Vérifier validation</span>
                        </button>

                        <a
                          href={`https://wa.me/221776064596?text=${encodeURIComponent(
                            `Bonjour Administrateur SunuPost, j'ai envoyé mon paiement Wave (${currentPlan.priceXof} F) pour ma boutique ${businessName || firstName}. Réf : ${waveRef || 'Wave'}. Pourriez-vous valider mon compte ?`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold underline"
                        >
                          Relancer l'admin sur WhatsApp
                        </a>
                      </div>
                    </div>
                  )}

                  {/* État 4: VALIDÉ -> Accès direct à l'abonnement payant ! */}
                  {paymentStatus === 'APPROVED' && (
                    <div className="space-y-4 pt-2 animate-in fade-in">
                      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs space-y-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                          <span className="font-black text-sm text-emerald-900">
                            Paiement validé par l'administrateur !
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-800">
                          Félicitations ! Votre paiement Wave a été confirmé. Vous accédez directement à votre abonnement officiel <strong className="font-bold text-emerald-900">{currentPlan?.name || '4 900 FCFA'}</strong> !
                        </p>
                      </div>

                      <button
                        type="button"
                        id="btn-access-platform-approved"
                        onClick={handleFinalAccess}
                        disabled={isSubmitting}
                        className="w-full py-4 px-6 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-black text-base shadow-xl shadow-emerald-700/30 flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Sparkles className="w-5 h-5" />
                        <span>Accéder directement à mon abonnement officiel</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}

                  {/* État 5: REFUSÉ PAR L'ADMINISTRATEUR */}
                  {paymentStatus === 'REJECTED' && (
                    <div className="space-y-4 pt-2 animate-in fade-in">
                      <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-950 text-xs space-y-2">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-rose-700 shrink-0" />
                          <span className="font-black text-sm text-rose-900">
                            Paiement non confirmé par l'administrateur
                          </span>
                        </div>
                        <p className="text-[11px] text-rose-800">
                          {rejectionReason || "L'administrateur n'a pas pu valider ce règlement Wave. Veuillez le contacter pour vérifier la transaction."}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentStatus('NOT_INITIATED');
                            setWaveRef(null);
                          }}
                          className="flex-1 py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
                        >
                          Réessayer avec Wave
                        </button>
                        <a
                          href="https://wa.me/221776064596?text=Bonjour,%20mon%20paiement%20Wave%20n'a%20pas%20été%20validé."
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          Contacter l'Admin WhatsApp
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Bouton retour étape 3 */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Retour au calendrier éditorial</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
