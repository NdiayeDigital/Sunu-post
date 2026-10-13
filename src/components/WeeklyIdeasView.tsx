import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Copy,
  Check,
  Share2,
  Image as ImageIcon,
  CheckCircle2,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
  Tag,
  MessageCircle,
  TrendingUp,
  Flame,
  ArrowRight,
  Filter,
  X,
  Video,
  Smartphone,
  Zap,
  Target,
  FileDown,
  Printer,
  Bell,
  CalendarDays
} from 'lucide-react';
import { ContentAssignment, BusinessProfile, Plan, ContentIdea } from '../types';
import { SECTORS } from '../data/seedData';
import { VisualCardModal } from './VisualCardModal';
import { FeedbackModal } from './FeedbackModal';
import { WeeklyPdfExportModal } from './WeeklyPdfExportModal';
import { WeeklyNotificationConfigModal } from './WeeklyNotificationConfigModal';
import { ServiceWorkerPushPermissionPrompt } from './ServiceWorkerPushPermissionPrompt';
import { getWeeklyPushConfig, DAYS_OF_WEEK } from '../utils/weeklyNotificationManager';
import { adaptAssignmentsToSchedule } from '../utils/editorialCalendarDefaults';

interface WeeklyIdeasViewProps {
  assignments: ContentAssignment[];
  profile: BusinessProfile | null;
  plan: Plan | null;
  onAction: (ideaId: string, actionType: string, details?: string) => Promise<void>;
  onFeedback: (ideaId: string, data: { result: any; rating: number; comment?: string }) => Promise<void>;
  onNavigateToSubscription: () => void;
  onNavigateToCampaigns: () => void;
  onNavigateToClosingAds?: () => void;
  onOpenEditorialCalendar?: () => void;
}

export const WeeklyIdeasView: React.FC<WeeklyIdeasViewProps> = ({
  assignments,
  profile,
  plan,
  onAction,
  onFeedback,
  onNavigateToSubscription,
  onNavigateToCampaigns,
  onNavigateToClosingAds,
  onOpenEditorialCalendar
}) => {
  const [filter, setFilter] = React.useState<'ALL' | 'PENDING' | 'COPIED' | 'USED'>('ALL');
  const [calendarOnlyFilter, setCalendarOnlyFilter] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [copiedCtaId, setCopiedCtaId] = React.useState<string | null>(null);
  const [justMarkedUsedId, setJustMarkedUsedId] = React.useState<string | null>(null);
  const [expandedWolof, setExpandedWolof] = React.useState<Record<string, boolean>>({});
  const [selectedVisualIdea, setSelectedVisualIdea] = React.useState<ContentIdea | null>(null);
  const [feedbackIdea, setFeedbackIdea] = React.useState<{ id: string; title: string } | null>(null);
  const [selectedChannelPerIdea, setSelectedChannelPerIdea] = React.useState<Record<string, 'TIKTOK' | 'WHATSAPP' | 'FACEBOOK' | 'INSTAGRAM'>>({});
  const [showPdfModal, setShowPdfModal] = React.useState(false);
  const [showWeeklyNotifModal, setShowWeeklyNotifModal] = React.useState(false);
  const [weeklyNotifConfig, setWeeklyNotifConfig] = React.useState(() => getWeeklyPushConfig());

  const businessName = profile?.businessName || 'Mon Activité';
  const whatsappNumber = profile?.whatsappNumber || '+221 77 000 00 00';
  const neighborhood = profile?.neighborhood || 'Dakar';
  const userSectorId = profile?.sectorId;
  const currentSector = SECTORS.find(s => s.id === userSectorId);

  // Template formatter for personalizing text and substituting placeholders
  const formatTemplate = React.useCallback((template: string) => {
    if (!template) return '';
    return template
      .replace(/{businessName}/g, businessName)
      .replace(/\[NOM DE LA BOUTIQUE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE BOUTIQUE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE RESTAURANT\]/gi, businessName)
      .replace(/\[NOM DE VOTRE SALON\]/gi, businessName)
      .replace(/\[NOM DE VOTRE ATELIER\]/gi, businessName)
      .replace(/\[NOM DE VOTRE PÂTISSERIE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE PATISSERIE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE COMMERCE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE GARAGE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE AGENCE\]/gi, businessName)
      .replace(/{whatsappNumber}/g, whatsappNumber)
      .replace(/{phone}/g, whatsappNumber)
      .replace(/\[VOTRE NUMÉRO\]/gi, whatsappNumber)
      .replace(/\[VOTRE NUMÉRO WHATSAPP\]/gi, whatsappNumber)
      .replace(/\[NUMÉRO DE RÉSERVATION\]/gi, whatsappNumber)
      .replace(/\[INSÉRER NUMÉRO\]/gi, whatsappNumber)
      .replace(/\[INSÉRER VOTRE NUMÉRO\]/gi, whatsappNumber)
      .replace(/{neighborhood}/g, neighborhood)
      .replace(/\[QUARTIER\]/gi, neighborhood)
      .replace(/\[VOTRE QUARTIER\]/gi, neighborhood)
      .replace(/{clientName}/g, 'Cher(e) client(e)');
  }, [businessName, whatsappNumber, neighborhood]);

  // STRICT SECTOR FILTERING: Filter ideas strictly by this registered user's sectorId
  const sectorAssignments = React.useMemo(() => {
    if (!userSectorId) return assignments;
    return assignments.filter(item => {
      if (!item.idea) return false;
      // If the idea has a sectorId, it must strictly match the user's registered sectorId
      return item.idea.sectorId === userSectorId;
    });
  }, [assignments, userSectorId]);

  const toggleWolof = (id: string) => {
    setExpandedWolof(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyText = async (idea: ContentIdea) => {
    const formattedBody = formatTemplate(idea.body);
    const formattedCta = formatTemplate(idea.callToAction);
    const fullText = `${formattedBody}\n\n👉 ${formattedCta}\n📱 WhatsApp : ${whatsappNumber}\n📍 ${businessName} (${neighborhood})\n\n${idea.hashtags.join(' ')}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedId(idea.id);
      setTimeout(() => setCopiedId(null), 2500);
      onAction(idea.id, 'COPY_TEXT', 'Texte de la publication copié');
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleCopyCta = async (idea: ContentIdea) => {
    const formattedCta = formatTemplate(idea.callToAction);
    try {
      await navigator.clipboard.writeText(formattedCta);
      setCopiedCtaId(idea.id);
      setTimeout(() => setCopiedCtaId(null), 2000);
      onAction(idea.id, 'COPY_CTA', `CTA copié: ${formattedCta}`);
    } catch (err) {
      console.error('Failed to copy CTA', err);
    }
  };

  const handleWhatsAppShare = async (idea: ContentIdea) => {
    const formattedBody = formatTemplate(idea.body);
    const formattedCta = formatTemplate(idea.callToAction);
    const shareText = `🇸🇳 *${businessName}*\n\n${formattedBody}\n\n👉 *${formattedCta}*\n📱 WhatsApp : ${whatsappNumber}\n📍 ${neighborhood}\n\n${idea.hashtags.join(' ')}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

    // 1. Priorité à l'API Web Share native si disponible (mobile, PWA, navigateurs supportés)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${businessName} - ${idea.title}`,
          text: shareText
        });
        onAction(idea.id, 'SHARE_WHATSAPP', 'Partage via Web Share API');
        return;
      } catch (err: any) {
        // Si l'utilisateur a annulé le partage natif, ne rien faire
        if (err?.name === 'AbortError') {
          return;
        }
        console.warn('[Web Share API notice, bascule vers wa.me]:', err);
      }
    }

    // 2. Fallback standard : ouvrir directement le lien wa.me pré-rempli
    window.open(waUrl, '_blank');
    onAction(idea.id, 'SHARE_WHATSAPP', 'Partage direct vers WhatsApp wa.me');
  };

  const handleMarkUsed = async (idea: ContentIdea) => {
    try {
      setJustMarkedUsedId(idea.id);
      setTimeout(() => setJustMarkedUsedId(null), 3500);
      await onAction(idea.id, 'MARK_USED', 'Publication marquée comme utilisée');
    } catch (err) {
      console.error('Failed to mark used', err);
    }
  };

  // Filter items based on sectorAssignments and editorial schedule
  const adaptedSectorAssignments = React.useMemo(() => {
    return adaptAssignmentsToSchedule(sectorAssignments, profile?.editorialSchedule);
  }, [sectorAssignments, profile?.editorialSchedule]);

  const scheduleSlots = profile?.editorialSchedule?.slots || [];
  const activeDaysCount = scheduleSlots.filter(s => s.enabled).length;

  const filteredAssignments = React.useMemo(() => {
    return adaptedSectorAssignments.filter(item => {
      if (calendarOnlyFilter && scheduleSlots.length > 0) {
        const dayStr = item.dayOfWeek ? String(item.dayOfWeek) : (item.idea?.suggestedDay || '').toLowerCase();
        const enabledDays = scheduleSlots.filter(s => s.enabled).map(s => s.dayNameFr.toLowerCase());
        const isMatched = Boolean((item as any).isCustomCalendarMatched) || enabledDays.some(d => dayStr.includes(d));
        if (!isMatched) return false;
      }
      if (filter === 'PENDING') return item.deliveryStatus === 'SENT' || item.deliveryStatus === 'OPENED' || item.deliveryStatus === 'PENDING';
      if (filter === 'COPIED') return item.deliveryStatus === 'COPIED' || item.deliveryStatus === 'DOWNLOADED';
      if (filter === 'USED') return item.deliveryStatus === 'USED';
      return true;
    });
  }, [adaptedSectorAssignments, filter, calendarOnlyFilter, scheduleSlots]);

  const totalAvailable = sectorAssignments.length;
  const totalUsed = sectorAssignments.filter(a => a.deliveryStatus === 'USED').length;
  const totalCopied = sectorAssignments.filter(a => a.deliveryStatus === 'COPIED' || a.deliveryStatus === 'USED').length;

  const renderChannelAdvice = (idea: ContentIdea, channel: 'TIKTOK' | 'WHATSAPP' | 'FACEBOOK' | 'INSTAGRAM') => {
    if (channel === 'TIKTOK') {
      return (
        <div className="p-3 rounded-xl bg-rose-50/90 border border-rose-200 text-xs space-y-1.5 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="font-bold text-rose-900 flex items-center gap-1">
              <Video className="w-3.5 h-3.5 text-rose-600" />
              Norme TikTok (Format 9:16 vertical • 1080x1920)
            </span>
            <span className="text-[10px] bg-rose-200/70 text-rose-900 font-bold px-1.5 py-0.5 rounded">
              Durée idéale : 18-28s
            </span>
          </div>
          <p className="text-slate-700">
            <strong className="text-slate-900">Hook verbal direct (0-3s) :</strong> « Arrêtez d'acheter sans vérifier la qualité ! Regardez ce que nous avons reçu aujourd'hui... »
          </p>
          <div className="text-[11px] text-rose-800 font-medium">
            💡 <strong>Algorithme :</strong> TikTok favorise la complétion (&gt;30%). Gardez un rythme soutenu, écrivez vos sous-titres dans la safe zone (au centre) et invitez à commenter un mot-clé précis pour recevoir le lien Wave.
          </div>
        </div>
      );
    }

    if (channel === 'WHATSAPP') {
      return (
        <div className="p-3 rounded-xl bg-emerald-50/90 border border-emerald-200 text-xs space-y-1.5 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-900 flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
              Norme Statut WhatsApp (Vente directe & Proximité)
            </span>
            <span className="text-[10px] bg-emerald-200/70 text-emerald-900 font-bold px-1.5 py-0.5 rounded">
              2 à 3 statuts max
            </span>
          </div>
          <p className="text-slate-700">
            <strong className="text-slate-900">Structure recommandée :</strong> Photo réelle bien éclairée en Diapo 1, Prix + Zone de livraison en Diapo 2, et invitation à répondre au statut avec « JE PRENDS » en Diapo 3.
          </p>
          <div className="text-[11px] text-emerald-800 font-medium">
            💡 <strong>Heures de pointe :</strong> Publiez à 11h30 (avant la pause déjeuner) ou à 19h00. Les contacts qui voient vos statuts sont vos clients les plus chauds !
          </div>
        </div>
      );
    }

    if (channel === 'FACEBOOK') {
      return (
        <div className="p-3 rounded-xl bg-blue-50/90 border border-blue-200 text-xs space-y-1.5 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="font-bold text-blue-900 flex items-center gap-1">
              <Share2 className="w-3.5 h-3.5 text-blue-700" />
              Norme Facebook Ads & Post de Page (Architecture 6 Blocs)
            </span>
            <span className="text-[10px] bg-blue-200/70 text-blue-900 font-bold px-1.5 py-0.5 rounded">
              Carré 1:1 ou 4:5
            </span>
          </div>
          <p className="text-slate-700">
            <strong className="text-slate-900">Copywriting :</strong> Accroche forte en 1ère ligne, problème identifiable, solution, preuve client, levée de l'objection (livraison Wave/OM) et bouton WhatsApp.
          </p>
          <div className="text-[11px] text-blue-800 font-medium">
            💡 <strong>Algorithme :</strong> Évitez les liens externes dans le corps du texte. Utilisez le bouton natif WhatsApp ou demandez de commenter un mot-clé précis pour booster la portée organique.
          </div>
        </div>
      );
    }

    return (
      <div className="p-3 rounded-xl bg-purple-50/90 border border-purple-200 text-xs space-y-1.5 animate-in fade-in duration-200">
        <div className="flex items-center justify-between">
          <span className="font-bold text-purple-900 flex items-center gap-1">
            <Smartphone className="w-3.5 h-3.5 text-purple-700" />
            Norme Instagram (Reels & Carrousels visuels)
          </span>
          <span className="text-[10px] bg-purple-200/70 text-purple-900 font-bold px-1.5 py-0.5 rounded">
            Reel 9:16 ou Carrousel 4:5
          </span>
        </div>
        <p className="text-slate-700">
          <strong className="text-slate-900">Règle des 125 caractères :</strong> Les 125 premiers caractères doivent créer la curiosité avant le bouton « ...plus ».
        </p>
        <div className="text-[11px] text-purple-800 font-medium">
          💡 <strong>Algorithme :</strong> L'algorithme favorise les partages en DM et les sauvegardes. Invitez votre audience à enregistrer la publication ou à écrire en DM pour commander.
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner / Header */}
      <div className="bg-gradient-to-br from-emerald-800 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Secteur : {currentSector?.name || 'Marché Sénégal'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Mes Outils & Idées de Publications
            </h1>
            <p className="text-sm text-emerald-100 max-w-2xl leading-relaxed font-normal">
              Publications calibrées exclusivement pour le secteur{' '}
              <strong className="text-amber-300 font-bold">{currentSector?.name || 'de votre activité'}</strong> pour{' '}
              <strong className="text-white font-bold">{businessName}</strong>. Copiez, collez sur votre statut WhatsApp ou vos réseaux et observez les retours clients.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            {/* Quick Metrics Badge */}
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
              <div className="px-3 text-center border-r border-white/20">
                <div className="text-lg font-black text-white">{totalAvailable}</div>
                <div className="text-[10px] text-emerald-100 uppercase font-bold">Disponibles</div>
              </div>
              <div className="px-3 text-center border-r border-white/20">
                <div className="text-lg font-black text-emerald-300">{totalCopied}</div>
                <div className="text-[10px] text-emerald-100 uppercase font-bold">Copiées</div>
              </div>
              <div className="px-3 text-center">
                <div className="text-lg font-black text-amber-300">{totalUsed}</div>
                <div className="text-[10px] text-emerald-100 uppercase font-bold">Déclarées</div>
              </div>
            </div>
          </div>
        </div>

        {/* Banner Calendrier Synchronisé */}
        {profile?.editorialSchedule && (
          <div className="mt-4 p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>
                <strong>Planning synchronisé :</strong> Vos idées sont calées sur votre rythme de{' '}
                <span className="text-amber-300 font-bold">{activeDaysCount > 0 ? `${activeDaysCount} jours` : '4 jours'}</span>.
              </span>
            </div>
            {onOpenEditorialCalendar && (
              <button
                type="button"
                id="btn-adjust-schedule-weekly-ideas"
                onClick={onOpenEditorialCalendar}
                className="self-start sm:self-auto px-3 py-1 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Ajuster mon planning</span>
              </button>
            )}
          </div>
        )}

        {/* Filter Pills & PDF Export */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 pt-4 border-t border-white/15">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <button
              id="filter-all"
              onClick={() => setFilter('ALL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                filter === 'ALL' && !calendarOnlyFilter
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
              }`}
            >
              Toutes ({totalAvailable})
            </button>
            {activeDaysCount > 0 && (
              <button
                id="filter-calendar-schedule"
                onClick={() => setCalendarOnlyFilter(!calendarOnlyFilter)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  calendarOnlyFilter
                    ? 'bg-emerald-400 text-slate-950 shadow-md ring-2 ring-emerald-300'
                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Mon Calendrier ({activeDaysCount}j)</span>
              </button>
            )}
            <button
              id="filter-pending"
              onClick={() => setFilter('PENDING')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                filter === 'PENDING'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
              }`}
            >
              Prêtes à poster ({sectorAssignments.filter(a => a.deliveryStatus === 'SENT' || a.deliveryStatus === 'OPENED' || a.deliveryStatus === 'PENDING').length})
            </button>
            <button
              id="filter-copied"
              onClick={() => setFilter('COPIED')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                filter === 'COPIED'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
              }`}
            >
              Copiées ({sectorAssignments.filter(a => a.deliveryStatus === 'COPIED' || a.deliveryStatus === 'DOWNLOADED').length})
            </button>
            <button
              id="filter-used"
              onClick={() => setFilter('USED')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                filter === 'USED'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
              }`}
            >
              Résultats déclarés ({totalUsed})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              id="btn-open-weekly-notif-modal"
              onClick={() => setShowWeeklyNotifModal(true)}
              className={`flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs shadow-md transition-all shrink-0 cursor-pointer border ${
                weeklyNotifConfig.enabled
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
              title="Configurer les notifications push pour les nouvelles idées"
            >
              <Bell className="w-4 h-4 text-slate-950" />
              <span>
                Rappel Hebdo (
                {weeklyNotifConfig.enabled
                  ? `${DAYS_OF_WEEK.find(d => d.value === weeklyNotifConfig.dayOfWeek)?.label || 'Lundi'} ${weeklyNotifConfig.preferredTime}`
                  : 'Désactivé'}
                )
              </span>
            </button>

            <button
              id="btn-open-pdf-modal"
              onClick={() => setShowPdfModal(true)}
              className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-950 font-bold text-xs shadow-md transition-all shrink-0 cursor-pointer border border-white/30"
              title="Générer un PDF récapitulatif à imprimer ou partager"
            >
              <FileDown className="w-4 h-4 text-emerald-700" />
              <span>Récapitulatif PDF / Imprimer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Service Worker Background Push Permission Callout (Alerts even when closed) */}
      <ServiceWorkerPushPermissionPrompt
        profile={profile}
        ideasCount={sectorAssignments.length}
        onOpenConfigModal={() => setShowWeeklyNotifModal(true)}
        variant="card"
      />

      {/* Weekly Push Reminder Notification Info Bar */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl shrink-0 ${weeklyNotifConfig.enabled ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-500'}`}>
            <Bell className={`w-4 h-4 ${weeklyNotifConfig.enabled ? 'text-amber-700' : 'text-slate-400'}`} />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">Rappels push locaux chaque semaine</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                weeklyNotifConfig.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
              }`}>
                {weeklyNotifConfig.enabled
                  ? `Actif • Chaque ${DAYS_OF_WEEK.find(d => d.value === weeklyNotifConfig.dayOfWeek)?.label || 'Lundi'} à ${weeklyNotifConfig.preferredTime}`
                  : 'Désactivé'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {weeklyNotifConfig.enabled
                ? `Une alerte push sur votre appareil vous préviendra pour découvrir vos 7 nouvelles publications dès leur mise à disposition.`
                : `Activez le rappel push local pour être averti dès que votre planning hebdomadaire est prêt à être publié.`}
            </p>
          </div>
        </div>

        <button
          id="btn-weekly-notif-configure"
          type="button"
          onClick={() => setShowWeeklyNotifModal(true)}
          className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer flex items-center gap-1.5 self-end sm:self-auto shrink-0"
        >
          <Bell className="w-3.5 h-3.5 text-emerald-700" />
          <span>{weeklyNotifConfig.enabled ? 'Modifier l’heure' : 'Configurer'}</span>
        </button>
      </div>

      {/* Ideas Cards List */}
      {filteredAssignments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto text-xl">
            📭
          </div>
          <h3 className="font-bold text-slate-900 text-base">
            {sectorAssignments.length === 0
              ? `Aucune publication assignée pour le secteur « ${currentSector?.name || 'actuel'} »`
              : 'Aucune publication dans ce filtre'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {sectorAssignments.length === 0
              ? 'Toutes les publications sont strictement isolées par domaine d\'activité. De nouveaux scripts sectoriels sont ajoutés chaque semaine par nos stratèges.'
              : 'Consultez les autres filtres ou découvrez nos packs événements pour enrichir votre planning.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {sectorAssignments.length > 0 && filter !== 'ALL' && (
              <button
                onClick={() => setFilter('ALL')}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs text-slate-800 font-bold transition-colors cursor-pointer"
              >
                Voir toutes les idées du secteur
              </button>
            )}
            <button
              onClick={onNavigateToCampaigns}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs text-white font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Découvrir les campagnes événementielles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-6">
          <AnimatePresence initial={false}>
            {filteredAssignments.map(assignment => {
              const idea = assignment.idea;
              if (!idea) return null;

              const isCopied = copiedId === idea.id;
              const isCtaCopied = copiedCtaId === idea.id;
              const isUsed = assignment.deliveryStatus === 'USED';
              const isJustMarkedUsed = justMarkedUsedId === idea.id;
              const showWolof = expandedWolof[idea.id];
              const activeChannel = selectedChannelPerIdea[idea.id] || 'WHATSAPP';
              const matchingSlot = (assignment as any).calendarSlot || scheduleSlots.find(s => {
                if (!s.enabled) return false;
                const sugDay = (idea.suggestedDay || '').toLowerCase();
                return sugDay.includes(s.dayNameFr.toLowerCase()) || s.dayNameFr.toLowerCase().includes(sugDay);
              });

              return (
                <motion.div
                  key={assignment.id}
                  id={`card-idea-${idea.id}`}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: isCopied ? 1.008 : isJustMarkedUsed ? 1.008 : 1
                  }}
                  whileHover={{
                    y: -5,
                    transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                  }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className={`group bg-white border rounded-3xl p-6 sm:p-7 space-y-5 transition-all duration-300 relative overflow-hidden shadow-xs hover:shadow-xl hover:shadow-emerald-950/8 ${
                    isUsed
                      ? 'border-emerald-300 ring-1 ring-emerald-400/30'
                      : isCopied
                      ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                      : assignment.deliveryStatus === 'COPIED'
                      ? 'border-blue-300 ring-1 ring-blue-400/30'
                      : 'border-slate-200/90 hover:border-emerald-300/80'
                  }`}
                >
                  {/* Top interactive highlight indicator bar on card hover */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                  {/* Top Status & Feedback Alert Banner */}
                  <AnimatePresence>
                    {isCopied && (
                      <motion.div
                        key="copied-toast"
                        initial={{ opacity: 0, y: -12, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -12, height: 0 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                        className="overflow-hidden"
                      >
                        <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-xs font-bold shadow-md">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-white text-emerald-700 flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                            <span>Texte copié avec succès ! Prêt à être collé sur votre statut WhatsApp ou vos réseaux.</span>
                          </div>
                          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-mono shrink-0">
                            Presse-papier ✓
                          </span>
                        </div>
                      </motion.div>
                    )}
                    {isJustMarkedUsed && (
                      <motion.div
                        key="used-toast"
                        initial={{ opacity: 0, y: -12, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -12, height: 0 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                        className="overflow-hidden"
                      >
                        <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 text-white text-xs font-bold shadow-md">
                          <div className="flex items-center gap-2">
                            <span className="text-base">🎉</span>
                            <span>Publication marquée comme utilisée avec succès ! Bravo pour votre régularité.</span>
                          </div>
                          <button
                            onClick={() => setFeedbackIdea({ id: idea.id, title: idea.title })}
                            className="text-[11px] bg-amber-400 text-slate-950 px-3 py-1 rounded-xl font-black hover:bg-amber-300 transition cursor-pointer shrink-0"
                          >
                            Déclarer le résultat →
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Card Top: Badges & Timing */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Commercial Objective Badge */}
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold">
                        <Flame className="w-3.5 h-3.5 text-amber-700" />
                        {idea.objective}
                      </span>

                      {/* Calendar Slot Match Badge */}
                      {matchingSlot && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-100 border border-purple-200 text-purple-900 text-xs font-bold shadow-2xs">
                          <CalendarDays className="w-3.5 h-3.5 text-purple-700" />
                          <span>Créneau prévu : {matchingSlot.dayNameFr} à {matchingSlot.timeSlot}</span>
                        </span>
                      )}

                      {/* Status Chip with Animated Spring Transition */}
                      <AnimatePresence mode="wait">
                        {isUsed ? (
                          <motion.span
                            key="chip-used"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Publié & Utilisé</span>
                          </motion.span>
                        ) : assignment.deliveryStatus === 'COPIED' ? (
                          <motion.span
                            key="chip-copied"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-100 border border-blue-200 text-blue-800 text-xs font-bold"
                          >
                            <Copy className="w-3.5 h-3.5 text-blue-700" />
                            <span>Copié</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="chip-ready"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold"
                          >
                            ✨ Prêt à poster
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Timing Pill */}
                    <div className="flex items-center gap-3 text-xs text-slate-500 font-medium bg-slate-100 px-3 py-1 rounded-xl">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-600" />
                        {idea.suggestedDay}
                      </span>
                      {idea.suggestedTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-600" />
                          {idea.suggestedTime}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title */}
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-emerald-950 tracking-tight transition-colors">
                      {idea.title}
                    </h3>
                  </div>

                  {/* Multi-Channel Switcher (TikTok, WhatsApp Status, Facebook, Instagram) */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-emerald-600" />
                        Adapter au canal de publication :
                      </span>
                      {onNavigateToClosingAds && (
                        <button
                          onClick={onNavigateToClosingAds}
                          className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
                        >
                          <Zap className="w-3 h-3 text-amber-500" />
                          <span>Studio Normes & Algorithme TikTok →</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'TIKTOK', label: 'TikTok (9:16)', icon: Video },
                        { id: 'WHATSAPP', label: 'Statut WhatsApp', icon: MessageCircle },
                        { id: 'FACEBOOK', label: 'Facebook Post/Ad', icon: Share2 },
                        { id: 'INSTAGRAM', label: 'Instagram Reel', icon: Smartphone }
                      ].map(ch => {
                        const isSelected = activeChannel === ch.id;
                        return (
                          <motion.button
                            key={ch.id}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedChannelPerIdea(prev => ({ ...prev, [idea.id]: ch.id as any }))}
                            className={`px-3 py-2 rounded-xl text-left border transition cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                              isSelected
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <ch.icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                            <span className="truncate">{ch.label}</span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeChannel}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                      >
                        {renderChannelAdvice(idea, activeChannel)}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Post Body (Ready-to-copy card with reactive border/background) */}
                  <motion.div
                    animate={{
                      borderColor: isCopied ? 'rgb(52, 211, 153)' : 'rgb(226, 232, 240)',
                      backgroundColor: isCopied ? 'rgba(236, 253, 245, 0.7)' : 'rgba(248, 250, 252, 1)'
                    }}
                    transition={{ duration: 0.25 }}
                    className="relative rounded-2xl border p-4 sm:p-5 group transition-colors"
                  >
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 flex items-center justify-between">
                      <span>Texte prêt à copier pour votre publication</span>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleCopyText(idea)}
                        className="text-emerald-700 hover:text-emerald-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {isCopied ? (
                            <motion.span
                              key="copied-top"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                              className="flex items-center gap-1 text-emerald-700"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span>Copié !</span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="copy-top"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              className="flex items-center gap-1"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Tout copier</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed font-normal">
                      {formatTemplate(idea.body)}
                    </p>

                    {/* Hashtags */}
                    <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap gap-1.5 text-[11px] text-emerald-800 font-mono font-semibold">
                      {idea.hashtags.map((tag, i) => (
                        <span key={i} className="hover:underline cursor-pointer">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>

                  {/* Wolof Variant Accordion with Fluid Motion Transition */}
                  {idea.wolofSnippet && (
                    <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 overflow-hidden">
                      <button
                        onClick={() => toggleWolof(idea.id)}
                        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-amber-900 hover:bg-amber-100/70 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-base">🇸🇳</span>
                          <span>Variante & touche en Wolof authentique</span>
                        </span>
                        {showWolof ? <ChevronUp className="w-4 h-4 text-amber-800" /> : <ChevronDown className="w-4 h-4 text-amber-800" />}
                      </button>

                      <AnimatePresence>
                        {showWolof && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-3.5 pt-1 text-xs space-y-1.5 bg-amber-50 border-t border-amber-200/60">
                              <div className="font-semibold text-emerald-900 italic text-sm">
                                « {idea.wolofSnippet} »
                              </div>
                              {idea.wolofSnippetTranslation && (
                                <div className="text-[11px] text-amber-800 font-medium">
                                  Traduction : {idea.wolofSnippetTranslation}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Call To Action & Visual Suggestion Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* CTA Box */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between gap-2">
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                          Appel à l'action recommandé (CTA)
                        </div>
                        <div className="text-xs font-bold text-emerald-950">
                          👉 {formatTemplate(idea.callToAction)}
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleCopyCta(idea)}
                        className="self-start text-[11px] text-emerald-800 hover:text-emerald-950 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {isCtaCopied ? (
                            <motion.span
                              key="cta-copied"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              className="flex items-center gap-1 text-emerald-700"
                            >
                              <Check className="w-3 h-3 text-emerald-700 stroke-[3]" />
                              <span>CTA Copié !</span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="cta-idle"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              className="flex items-center gap-1"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Copier ce CTA</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </div>

                    {/* Visual Advice & Graphic Template Trigger */}
                    <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 flex flex-col justify-between gap-2">
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase font-bold text-blue-800 tracking-wider flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />
                          Conseil Visuel Photo
                        </div>
                        <p className="text-xs text-slate-700 line-clamp-2">
                          {idea.visualSuggestion}
                        </p>
                      </div>
                      <button
                        id={`btn-visual-modal-${idea.id}`}
                        onClick={() => {
                          setSelectedVisualIdea(idea);
                          onAction(idea.id, 'VIEW_IDEA', 'Consultation du modèle visuel');
                        }}
                        className="self-start text-[11px] font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        Voir le modèle graphique visuel →
                      </button>
                    </div>
                  </div>

                  {/* Feedback Outcome Banner if already declared */}
                  {assignment.feedback && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
                          Résultat commercial déclaré : {assignment.feedback.result} ({assignment.feedback.rating}/5 ⭐)
                        </div>
                        {assignment.feedback.comment && (
                          <p className="text-slate-600 italic text-[11px]">
                            « {assignment.feedback.comment} »
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => setFeedbackIdea({ id: idea.id, title: idea.title })}
                        className="text-[11px] text-emerald-800 hover:underline shrink-0 font-bold cursor-pointer"
                      >
                        Modifier
                      </button>
                    </div>
                  )}

                  {/* Interactive Action Bar with Framer Motion Micro-interactions */}
                  <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-2.5 border-t border-slate-100">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                      {/* Copy Text Button with Smooth Spring Feedback */}
                      <motion.button
                        id={`btn-copy-idea-${idea.id}`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleCopyText(idea)}
                        className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer touch-target ${
                          isCopied
                            ? 'bg-emerald-700 text-white ring-2 ring-emerald-400/50'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {isCopied ? (
                            <motion.span
                              key="btn-copied"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                              className="flex items-center gap-1.5 text-emerald-100 font-bold"
                            >
                              <Check className="w-4 h-4 text-emerald-200 stroke-[3]" />
                              <span>Texte Copié !</span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="btn-copy"
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="flex items-center gap-1.5"
                            >
                              <Copy className="w-4 h-4" />
                              <span>Copier le texte</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>

                      {/* Direct Mark as Used Button with Spring Animation */}
                      <motion.button
                        id={`btn-mark-used-${idea.id}`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleMarkUsed(idea)}
                        className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer touch-target ${
                          isUsed
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {isUsed ? (
                            <motion.span
                              key="btn-used-done"
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.7, opacity: 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                              className="flex items-center gap-1.5 text-emerald-800"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Marqué comme utilisé</span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="btn-mark-action"
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.7, opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              className="flex items-center gap-1.5 text-slate-700"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Marquer comme utilisé</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>

                      {/* WhatsApp Direct Share Button */}
                      <motion.button
                        id={`btn-share-idea-${idea.id}`}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleWhatsAppShare(idea)}
                        className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-[#25D366] hover:bg-[#1faa4f] text-white flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer touch-target group/wa"
                        title="Partager directement ce contenu sur WhatsApp ou ouvrir le menu de partage"
                      >
                        <MessageCircle className="w-4 h-4 text-white shrink-0 group-hover/wa:scale-110 transition-transform" />
                        <span>Partager sur WhatsApp</span>
                      </motion.button>
                    </div>

                    {/* Declare Commercial Result / Feedback */}
                    <motion.button
                      id={`btn-feedback-idea-${idea.id}`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setFeedbackIdea({ id: idea.id, title: idea.title })}
                      className={`w-full sm:w-auto px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer touch-target ${
                        assignment.feedback
                          ? 'text-emerald-800 bg-emerald-50 border border-emerald-200'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      <span>{assignment.feedback ? 'Modifier résultat' : 'Déclarer résultat'}</span>
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Upgrade Banner if on free plan */}
      {plan?.priceXof === 0 && (
        <div className="bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-bold">
              ⚡ Passer à l'offre Pro Mensuelle
            </div>
            <h3 className="text-xl font-black text-white">
              Débloquez 5 idées/semaine + Packs Événements pour 4 900 FCFA/mois
            </h3>
            <p className="text-xs text-slate-200 max-w-xl">
              Payez facilement par Wave et accédez aux publications des fêtes (Tabaski, Ramadan, Rentrée) et à l'Assistant Closing WhatsApp.
            </p>
          </div>
          <button
            id="btn-upgrade-from-ideas"
            onClick={onNavigateToSubscription}
            className="px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-2 shrink-0 transition-transform active:scale-95 cursor-pointer"
          >
            <span>Voir les offres</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Visual Modal */}
      {selectedVisualIdea && (
        <VisualCardModal
          idea={selectedVisualIdea}
          profile={profile}
          onClose={() => setSelectedVisualIdea(null)}
          onTrackDownload={() => onAction(selectedVisualIdea.id, 'DOWNLOAD_IMAGE', 'Visuel téléchargé')}
        />
      )}

      {/* Feedback Modal */}
      {feedbackIdea && (
        <FeedbackModal
          contentTitle={feedbackIdea.title}
          onClose={() => setFeedbackIdea(null)}
          onSubmit={async data => {
            await onFeedback(feedbackIdea.id, data);
            setFeedbackIdea(null);
          }}
        />
      )}

      {/* Weekly PDF Export & Print Modal */}
      <WeeklyPdfExportModal
        isOpen={showPdfModal}
        onClose={() => setShowPdfModal(false)}
        assignments={sectorAssignments}
        profile={profile}
        plan={plan}
      />

      {/* Weekly Push Notification Config Modal */}
      <WeeklyNotificationConfigModal
        isOpen={showWeeklyNotifModal}
        onClose={() => {
          setShowWeeklyNotifModal(false);
          setWeeklyNotifConfig(getWeeklyPushConfig());
        }}
        profile={profile}
        ideasCount={totalAvailable}
      />
    </div>
  );
};
