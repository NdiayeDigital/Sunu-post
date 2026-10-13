import React from 'react';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  Flame,
  CheckCircle2,
  Copy,
  Calendar,
  Clock,
  MessageCircle,
  Share2,
  Target,
  Send,
  HelpCircle,
  Check,
  Camera,
  Image as ImageIcon,
  Smartphone,
  Package,
  FileDown,
  Bell,
  CalendarDays
} from 'lucide-react';
import { User, BusinessProfile, Subscription, ContentAssignment, ContentIdea, FeedbackResult } from '../types';
import { SECTORS } from '../data/seedData';
import { FeedbackModal } from './FeedbackModal';
import { WeeklyPerformanceChart } from './WeeklyPerformanceChart';
import { DailyReminderWidget } from './DailyReminderWidget';
import { StatusStoryGeneratorModal } from './StatusStoryGeneratorModal';
import { HomeProductCatalogSection } from './HomeProductCatalogSection';
import { WeeklyPdfExportModal } from './WeeklyPdfExportModal';
import { WeeklyNotificationConfigModal } from './WeeklyNotificationConfigModal';
import { ServiceWorkerPushPermissionPrompt } from './ServiceWorkerPushPermissionPrompt';
import { getWeeklyPushConfig, DAYS_OF_WEEK } from '../utils/weeklyNotificationManager';
import { getTodayScheduledSlot, getNextUpcomingSlot, getDefaultScheduleForSector } from '../utils/editorialCalendarDefaults';
import { downloadEditorialCalendarPdf } from '../utils/generateWeeklyPdf';

interface HomeViewProps {
  currentUser: User;
  profile: BusinessProfile | null;
  subscription: Subscription | null;
  assignments: ContentAssignment[];
  onNavigateToTab: (tab: string) => void;
  onAction: (ideaId: string, actionType: string, details?: string) => Promise<void>;
  onSaveProfile?: (updatedData: Partial<BusinessProfile>) => Promise<void>;
  onRefresh?: () => Promise<void>;
  onOpenEditorialCalendar?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  currentUser,
  profile,
  subscription,
  assignments,
  onNavigateToTab,
  onAction,
  onOpenEditorialCalendar
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [copiedPromptId, setCopiedPromptId] = React.useState<string | null>(null);
  const [showPromptDetails, setShowPromptDetails] = React.useState(false);
  const [feedbackIdea, setFeedbackIdea] = React.useState<{ id: string; title: string } | null>(null);
  const [activeStoryIdea, setActiveStoryIdea] = React.useState<ContentIdea | null>(null);
  const [showPdfModal, setShowPdfModal] = React.useState(false);
  const [showWeeklyNotifModal, setShowWeeklyNotifModal] = React.useState(false);
  const [weeklyNotifConfig, setWeeklyNotifConfig] = React.useState(() => getWeeklyPushConfig());

  const schedule = profile?.editorialSchedule;
  const todaySlot = React.useMemo(() => getTodayScheduledSlot(schedule), [schedule]);
  const upcomingInfo = React.useMemo(() => getNextUpcomingSlot(schedule), [schedule]);
  const activeDaysCount = schedule?.slots?.filter(s => s.enabled).length || 0;

  const businessName = profile?.businessName || 'Votre Activité';
  const neighborhood = profile?.neighborhood || 'Dakar';
  const whatsapp = profile?.whatsappNumber || '+221 77 000 00 00';
  const userSectorId = profile?.sectorId;
  const currentSector = SECTORS.find(s => s.id === userSectorId);
  const sectorName = currentSector?.name || 'Commerce & Services';

  // Strict sector isolation for entrepreneur view
  const sectorAssignments = React.useMemo(() => {
    if (!userSectorId) return assignments;
    return assignments.filter(a => a.idea && a.idea.sectorId === userSectorId);
  }, [assignments, userSectorId]);

  const readyIdeasCount = sectorAssignments.filter(a => a.deliveryStatus === 'SENT' || a.deliveryStatus === 'OPENED' || a.deliveryStatus === 'PENDING').length;
  const copiedCount = sectorAssignments.filter(a => a.deliveryStatus === 'COPIED' || a.deliveryStatus === 'USED').length;
  const usedCount = sectorAssignments.filter(a => a.deliveryStatus === 'USED' || a.feedback).length;

  // Real merchant commercial results based on actual recorded feedbacks
  const ordersCount = sectorAssignments.filter(a => a.feedback?.result === 'ORDER').length;
  const messagesCount = sectorAssignments.filter(a => a.feedback?.result === 'MESSAGE').length;
  const totalCommercialInteractions = ordersCount + messagesCount;
  const hasAnyActivity = usedCount > 0 || copiedCount > 0 || ordersCount > 0 || messagesCount > 0;

  const totalWeeklyIdeas = sectorAssignments.length || 3;
  const progressPercent = Math.min(100, Math.round((usedCount / totalWeeklyIdeas) * 100));

  const featuredAssignment = sectorAssignments[0];
  const featuredIdea = featuredAssignment?.idea;

  // Find the most recently used/copied assignment that has feedback or needs feedback
  const lastPublishedAssignment = sectorAssignments.find(a => a.deliveryStatus === 'USED' || a.deliveryStatus === 'COPIED');

  const handleCopyFeatured = async (idea: ContentIdea) => {
    const text = `${idea.body}\n\n👉 ${idea.callToAction}\n📱 WhatsApp : ${whatsapp}\n📍 ${businessName} (${neighborhood})\n\n${idea.hashtags.join(' ')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(idea.id);
      setTimeout(() => setCopiedId(null), 2500);
      onAction(idea.id, 'COPY_TEXT', 'Copié depuis accueil');
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopyPrompt = async (idea: ContentIdea) => {
    const promptText = idea.detailedVisualPrompt || `📸 PROMPT DE CRÉATION VISUELLE (Smartphone / Canva / IA) :\n"Créer un visuel percutant au format 9:16 pour [${businessName}]. Sujet : [INSÉRER VOTRE PRODUIT OU SERVICE]. Éclairage naturel du jour, rendu net et professionnel. Texte incrusté : '[INSÉRER PRIX EN FCFA]' avec logo WhatsApp vert et numéro [${whatsapp}]."`;
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedPromptId(idea.id);
      setTimeout(() => setCopiedPromptId(null), 2500);
      onAction(idea.id, 'COPY_PROMPT', 'Prompt visuel copié');
    } catch (e) {
      console.error(e);
    }
  };

  const handleWhatsAppShare = (idea: ContentIdea) => {
    const text = `🇸🇳 *${businessName}*\n\n${idea.body}\n\n👉 *${idea.callToAction}*\n📱 WhatsApp : ${whatsapp}\n📍 ${neighborhood}\n\n${idea.hashtags.join(' ')}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    onAction(idea.id, 'SHARE_WHATSAPP', 'Partage direct vers WhatsApp');
  };

  const getFeedbackLabel = (result?: FeedbackResult) => {
    switch (result) {
      case 'ORDER': return '🎉 Commande ferme reçue';
      case 'MESSAGE': return '💬 Messages WhatsApp reçus';
      case 'CALL': return '📞 Appels téléphoniques';
      case 'VISIT': return '🏪 Visite physique en boutique';
      case 'RESERVATION': return '📅 Réservation confirmée';
      case 'NO_RESULT': return '⏱️ Pas de réaction directe';
      default: return 'En attente de retour';
    }
  };

  return (
    <div className="space-y-6 pb-24 sm:pb-20 max-w-full overflow-x-hidden">
      {/* 1. Daily Peak Time Reminder Widget */}
      <DailyReminderWidget
        profile={profile}
        assignments={sectorAssignments}
        onOpenIdea={assignment => onNavigateToTab('ideas')}
        onOpenStoryStudio={() => setActiveStoryIdea(featuredIdea || null)}
      />

      {/* 1bis. MODULE CALENDRIER ÉDITORIAL COMMERCIAL DU MARCHAND */}
      <div className="bg-white border-2 border-emerald-700/20 rounded-3xl p-5 sm:p-6 shadow-md shadow-emerald-950/5 relative overflow-hidden space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-xs shrink-0">
              <CalendarDays className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-900">
                  Mon Calendrier Éditorial Commercial
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {activeDaysCount > 0 ? `${activeDaysCount} jours / semaine` : 'Rythme Recommandé 4j'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Planning synchronisé et adapté à vos pics de vente au Sénégal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              id="btn-download-editorial-pdf-home"
              onClick={() => {
                const activeSched = profile?.editorialSchedule || getDefaultScheduleForSector(profile?.sectorId, profile?.userId, profile?.businessName);
                downloadEditorialCalendarPdf(activeSched, profile);
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-300 hover:border-emerald-700 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Télécharger le planning complet en PDF pour consultation hors-ligne"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-700" />
              <span>PDF Planning</span>
            </button>

            <button
              type="button"
              id="btn-open-editorial-calendar-home"
              onClick={onOpenEditorialCalendar}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Modifier mon planning</span>
            </button>
          </div>
        </div>

        {todaySlot ? (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-emerald-50/50 border border-emerald-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-700 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  Aujourd'hui : {todaySlot.dayNameFr}
                </span>
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" />
                  Heure conseillée : {todaySlot.timeSlot} {todaySlot.peakHourLabel ? `(${todaySlot.peakHourLabel})` : ''}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
                  {todaySlot.objective === 'vente_directe' ? '🎯 Vente Directe' : todaySlot.objective === 'urgence_promo' ? '⚡ Promo Flash' : todaySlot.objective === 'notoriete' ? '✨ Notoriété' : '💬 Engagement'}
                </span>
              </div>

              <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                Thème du jour : <span className="text-emerald-900">{todaySlot.theme}</span>
              </h4>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="text-[11px] text-slate-500 font-semibold">Canaux ciblés :</span>
                {todaySlot.channels.map(ch => (
                  <span key={ch} className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[10px] font-bold">
                    {ch === 'whatsapp' ? '💬 Statut WhatsApp' : ch === 'instagram' ? '📸 Instagram' : ch === 'facebook' ? '👥 Facebook' : '🎵 TikTok'}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateToTab('ideas')}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Voir l'idée du jour</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveStoryIdea(featuredIdea || null)}
                className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
                <span>Créer Story 9:16</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700 uppercase">
                  Jour de préparation
                </span>
                {upcomingInfo && (
                  <span className="font-bold text-slate-800">
                    Prochaine publication : {upcomingInfo.slot.dayNameFr} à {upcomingInfo.slot.timeSlot}
                  </span>
                )}
              </div>
              <p className="text-slate-600">
                {upcomingInfo ? (
                  <>Thème prévu : <strong>{upcomingInfo.slot.theme}</strong>. Profitez de ce jour pour préparer vos photos et répondre aux clients WhatsApp.</>
                ) : (
                  <>Activez vos jours de publication pour recevoir vos idées personnalisées.</>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenEditorialCalendar}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shrink-0 cursor-pointer"
            >
              Ajuster les jours
            </button>
          </div>
        )}
      </div>

      {/* Service Worker Background Push Permission Callout */}
      <ServiceWorkerPushPermissionPrompt
        profile={profile}
        ideasCount={totalWeeklyIdeas}
        onOpenConfigModal={() => setShowWeeklyNotifModal(true)}
        variant="banner"
      />

      {/* Mini-Rapport Mensuel de Rentabilité Commerciale & Ventes (Spécification Commerçant) */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 border-2 border-emerald-500/40 rounded-3xl p-5 sm:p-7 text-white shadow-xl shadow-emerald-950/20 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/20 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                Bilan Mensuel & Rentabilité Commerciale
              </span>
              <p className="text-[11px] text-slate-300">
                Impact direct de vos publications SunuPost sur vos ventes WhatsApp
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-300 font-black text-xs self-start sm:self-auto">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {hasAnyActivity ? 'Activité en cours' : 'Nouvel inscrit • Prêt à démarrer'}
          </span>
        </div>

        {/* Highlight Quote */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs space-y-2">
          {hasAnyActivity ? (
            <>
              <p className="text-sm sm:text-base font-extrabold text-white leading-relaxed">
                « Ce mois-ci, vous avez publié <strong className="text-emerald-400 font-black underline decoration-emerald-500 underline-offset-4">{usedCount} fois</strong> et enregistré <strong className="text-amber-300 font-black underline decoration-amber-400 underline-offset-4">{ordersCount} commande{ordersCount > 1 ? 's' : ''} directe{ordersCount > 1 ? 's' : ''}</strong>. »
              </p>
              <p className="text-xs text-emerald-200/90 leading-relaxed">
                Vos publications sont actives et continuent de générer des opportunités commerciales.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm sm:text-base font-extrabold text-white leading-relaxed">
                « Bienvenue sur SunuPost ! Vos compteurs sont prêts : publiez votre 1ère idée de la semaine pour enregistrer vos premières commandes clients WhatsApp. »
              </p>
              <p className="text-xs text-emerald-200/90 leading-relaxed">
                Dès votre 1ère vente conclue par Wave ou à la livraison, votre activité commencera à afficher son bilan de rentabilité en direct ici.
              </p>
            </>
          )}
        </div>

        {/* 4 Performance Metric Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-[10px] uppercase font-bold text-slate-400">Publications</div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-0.5">{usedCount}</div>
            <div className="text-[10px] text-slate-400">texte{usedCount > 1 ? 's' : ''} posté{usedCount > 1 ? 's' : ''}</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-[10px] uppercase font-bold text-slate-400">Commandes</div>
            <div className="text-xl sm:text-2xl font-black text-amber-300 mt-0.5">{ordersCount}</div>
            <div className="text-[10px] text-slate-400">vente{ordersCount > 1 ? 's' : ''} ferme{ordersCount > 1 ? 's' : ''}</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-[10px] uppercase font-bold text-slate-400">Messages WA</div>
            <div className="text-xl sm:text-2xl font-black text-sky-400 mt-0.5">{messagesCount}</div>
            <div className="text-[10px] text-slate-400">prospect{messagesCount > 1 ? 's' : ''} chaud{messagesCount > 1 ? 's' : ''}</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-[10px] uppercase font-bold text-slate-400">Copies</div>
            <div className="text-xl sm:text-2xl font-black text-emerald-300 mt-0.5">{copiedCount}</div>
            <div className="text-[10px] text-slate-400">action{copiedCount > 1 ? 's' : ''} effectuée{copiedCount > 1 ? 's' : ''}</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <span className="text-[11px] text-slate-400">
            Paiement sécurisé mensuel 4 900 FCFA sans engagement • Règlement direct par Wave
          </span>
          <button
            type="button"
            onClick={() => onNavigateToTab('subscription')}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition cursor-pointer shadow-md flex items-center justify-center gap-1.5"
          >
            <span>Gérer mon abonnement Wave</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Message personnalisé & Hero Header (Page 05 Spec) */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#7a2e0a] via-[#c85b28] to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#c85b28]/15">
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-[#f5b301] animate-pulse" />
            <span>Assistant Commercial • Marché Sénégal</span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Bonjour {(currentUser.firstName || currentUser.name || 'Commerçant').trim()}, voici votre idée pour aujourd'hui 👋
            </h1>
            <p className="text-sm sm:text-base text-amber-100 font-semibold">
              Conçue pour <strong className="text-[#f5b301] font-bold">{businessName}</strong> ({neighborhood} • {sectorName})
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed font-normal">
            « En moins de deux minutes, trouvez une publication adaptée à votre activité, copiez-la, personnalisez-la et publiez-la. »
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              id="btn-hero-see-ideas"
              onClick={() => onNavigateToTab('ideas')}
              className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-lg shadow-amber-950/20 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Voir le pack complet ({sectorAssignments.length} idées)</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>

            <button
              onClick={() => onNavigateToTab('products')}
              className="px-4 py-3 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 text-white font-bold text-xs border border-emerald-400/30 flex items-center gap-2 transition-colors active:scale-95 cursor-pointer backdrop-blur-xs"
            >
              <Package className="w-4 h-4 text-emerald-300" />
              <span>Mon Catalogue & Photos</span>
            </button>

            <button
              id="btn-hero-closing"
              onClick={() => onNavigateToTab('closing')}
              className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/25 flex items-center gap-2 transition-colors active:scale-95 cursor-pointer backdrop-blur-xs"
            >
              <MessageCircle className="w-4 h-4 text-amber-300" />
              <span>Assistant Closing</span>
            </button>

            <button
              id="btn-hero-closing-ads"
              onClick={() => onNavigateToTab('closing-ads')}
              className="px-4 py-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-bold text-xs border border-amber-400/40 flex items-center gap-2 transition-colors active:scale-95 cursor-pointer backdrop-blur-xs"
            >
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Studio Pubs & TikTok</span>
            </button>
          </div>
        </div>

        {/* Decorative ambient lights */}
        <div className="absolute right-0 top-0 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      </div>

      {/* 2bis. NOUVEAU : Carte d'Accès Rapide Studio Publicités & Étude Algorithme TikTok */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-emerald-800/60 rounded-3xl p-5 sm:p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-bold">
            <Flame className="w-3 h-3 text-amber-400" />
            Méthode Al Amin Ecom • Formats & Canaux
          </div>
          <h3 className="text-base sm:text-lg font-black text-white">
            Étude Algorithme TikTok & Publicités qui Closent
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
            Générez des scripts vidéo 9:16 (règle des 3s), adaptez vos posts par canal (WhatsApp, Facebook, Instagram) et découvrez les 4 facteurs décisifs de l'algorithme TikTok pour Dakar et Thiès.
          </p>
        </div>
        <button
          onClick={() => onNavigateToTab('closing-ads')}
          className="shrink-0 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-md"
        >
          <span>Ouvrir le Studio</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 3. Catalogue & Gestion des Ventes Produits (Spécification Utilisateur) */}
      <HomeProductCatalogSection
        profile={profile}
        onNavigateToCatalog={() => onNavigateToTab('catalog')}
        onAction={onAction}
      />

      {/* 4. Graphique de Suivi des Publications & Copies Opérationnelles */}
      <WeeklyPerformanceChart
        businessName={businessName}
        totalIdeasCount={totalWeeklyIdeas}
        usedIdeasCount={usedCount}
        onNavigateToCatalog={() => onNavigateToTab('catalog')}
      />

      {/* 4. Progression de la semaine */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs">
              📊
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Progression de la semaine</h2>
              <p className="text-xs text-slate-500">
                <strong className="text-slate-900">{usedCount}</strong> idée{usedCount > 1 ? 's' : ''} utilisée{usedCount > 1 ? 's' : ''} sur{' '}
                <strong className="text-slate-900">{totalWeeklyIdeas}</strong>
              </p>
            </div>
          </div>
          <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {progressPercent}% complété
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-600 to-teal-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Action to download/print PDF and Configure Weekly Push */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2.5 border-t border-slate-100">
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <span className="text-emerald-600 font-bold">●</span>
            Feuille de route de vos {totalWeeklyIdeas} publications de la semaine
          </span>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              id="btn-home-weekly-notif"
              type="button"
              onClick={() => setShowWeeklyNotifModal(true)}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl font-bold text-xs border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                weeklyNotifConfig.enabled
                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300 shadow-2xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
              title="Configurer les rappels push chaque semaine pour les nouvelles idées"
            >
              <Bell className={`w-3.5 h-3.5 ${weeklyNotifConfig.enabled ? 'text-amber-700' : 'text-slate-500'}`} />
              <span>
                Rappels Hebdo (
                {weeklyNotifConfig.enabled
                  ? `${DAYS_OF_WEEK.find(d => d.value === weeklyNotifConfig.dayOfWeek)?.label || 'Lundi'} ${weeklyNotifConfig.preferredTime}`
                  : 'Désactivé'}
                )
              </span>
            </button>

            <button
              id="btn-home-export-pdf"
              onClick={() => setShowPdfModal(true)}
              className="flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 font-bold text-xs border border-slate-200 hover:border-emerald-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-700" />
              <span>Télécharger / Imprimer PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5. Carte principale : "Mon Idée Recommandée" (Mode Publication qui vend) */}
      {featuredIdea && (
        <div className="bg-white border-2 border-emerald-600/30 hover:border-emerald-600 rounded-3xl p-6 sm:p-8 space-y-5 shadow-md shadow-emerald-950/5 transition-all">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-amber-100 text-amber-800">
                <Flame className="w-5 h-5" />
              </span>
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-700 uppercase tracking-wide">
                  <span>Recommandation du Jour</span>
                </div>
                <h3 className="font-bold text-slate-900 text-base sm:text-lg">{featuredIdea.title}</h3>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold bg-slate-100 px-3 py-1.5 rounded-xl">
              <Clock className="w-3.5 h-3.5 text-emerald-700" />
              <span>Moment conseillé : {featuredIdea.suggestedDay} ({featuredIdea.suggestedTime || '11h30'})</span>
            </div>
          </div>

          {/* Mini-fiche d'action "Mode Publication qui vend" */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
              <div className="text-[10px] font-bold text-emerald-800 uppercase">Objectif Commercial</div>
              <div className="font-bold text-slate-900 mt-0.5">{featuredIdea.objective}</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] font-bold text-slate-500 uppercase">Canal Conseillé</div>
              <div className="font-bold text-slate-900 mt-0.5">Statut WhatsApp + Story Instagram</div>
            </div>
            <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200/80">
              <div className="text-[10px] font-bold text-teal-800 uppercase">Indicateur à suivre</div>
              <div className="font-bold text-slate-900 mt-0.5">Messages WhatsApp & Commandes</div>
            </div>
          </div>

          {/* Texte prêt à copier */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <span>Texte prêt à copier & publier</span>
              <span className="text-emerald-700 font-semibold">Adapté à {businessName}</span>
            </div>

            <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed font-normal">
              {featuredIdea.body}
            </p>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="text-emerald-800">👉 Appel à l'action : {featuredIdea.callToAction}</span>
              <div className="flex flex-wrap gap-1 text-emerald-800 font-mono text-[11px]">
                {featuredIdea.hashtags.map((tag, i) => (
                  <span key={i} className="hover:underline">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Complete Visual Prompt Box with Placeholders */}
          <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <Camera className="w-4 h-4 text-blue-700" />
                <span>Prompt Complet de Création Visuelle (Photo / Canva / IA)</span>
              </div>
              <button
                onClick={() => handleCopyPrompt(featuredIdea)}
                className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1.5 transition-colors cursor-pointer bg-white px-3 py-1 rounded-lg border border-blue-200 shadow-xs"
              >
                {copiedPromptId === featuredIdea.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Prompt Copié !
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copier le Prompt
                  </>
                )}
              </button>
            </div>

            <div className="text-xs text-slate-700 bg-white/90 p-3.5 rounded-xl border border-blue-100/80 font-mono leading-relaxed whitespace-pre-line">
              {featuredIdea.detailedVisualPrompt || `📸 PROMPT DE CRÉATION VISUELLE :\n"Créer une photographie publicitaire haute définition au format 9:16 (Statut WhatsApp).\nSujet principal : [INSÉRER VOTRE PRODUIT : Ex. Assiette de plat du jour / Robe brodée].\nCadrage & Lumière : Éclairage naturel doux de 11h, gros plan net sans ombre.\nTexte incrusté : '[INSÉRER VOTRE PRIX OU OFFRE EN FCFA]' + badge '[NOM DE VOTRE BOUTIQUE]'.\nAppel à l'action : Logo WhatsApp avec texte 'Commander au [VOTRE NUMÉRO]'."`}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="text-xs text-slate-500 font-medium">
              💡 Conseil visuel : <span className="text-slate-800 font-semibold">{featuredIdea.visualSuggestion}</span>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 w-full sm:w-auto">
              {/* Studio 9:16 Story Direct Button */}
              <button
                onClick={() => setActiveStoryIdea(featuredIdea)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-linear-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer touch-target"
              >
                <Smartphone className="w-4 h-4" />
                <span>Créer Visuel Statut 9:16</span>
              </button>

              <button
                id="btn-home-copy-featured"
                onClick={() => handleCopyFeatured(featuredIdea)}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs active:scale-95 cursor-pointer touch-target ${
                  copiedId === featuredIdea.id
                    ? 'bg-emerald-800 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {copiedId === featuredIdea.id ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === featuredIdea.id ? 'Texte Copié !' : 'Copier le texte'}</span>
              </button>

              <button
                id="btn-home-share-whatsapp"
                onClick={() => handleWhatsAppShare(featuredIdea)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center justify-center gap-2 transition-colors cursor-pointer touch-target"
              >
                <Share2 className="w-4 h-4" />
                <span>Partager WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Raccourcis rapides vers Outils & Campagnes (Page 05 Spec) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigateToTab('ideas')}
          className="bg-white border border-slate-200 hover:border-emerald-500 p-5 rounded-2xl cursor-pointer transition-all shadow-xs hover:shadow-md space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
              Pack Hebdomadaire
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-base font-bold text-slate-900">Mes Idées de Publications</div>
          <p className="text-xs text-slate-500">
            Filtrez par objectif commercial, jour et canal.
          </p>
        </div>

        <div
          onClick={() => onNavigateToTab('products')}
          className="bg-white border border-slate-200 hover:border-amber-500 p-5 rounded-2xl cursor-pointer transition-all shadow-xs hover:shadow-md space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wide">
              Catalogue & Photos
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-base font-bold text-slate-900">Gestionnaire de Produits</div>
          <p className="text-xs text-slate-500">
            Importez vos photos et générez des visuels 9:16 en 1 clic.
          </p>
        </div>

        <div
          onClick={() => onNavigateToTab('closing')}
          className="bg-white border border-slate-200 hover:border-teal-500 p-5 rounded-2xl cursor-pointer transition-all shadow-xs hover:shadow-md space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-teal-800 uppercase tracking-wide">
              Conversion Directe
            </span>
            <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-colors">
              <MessageCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-base font-bold text-slate-900">Assistant Closing WhatsApp</div>
          <p className="text-xs text-slate-500">
            Réponses types aux objections prix et relances clients.
          </p>
        </div>
      </div>

      {/* Story 9:16 Modal */}
      {activeStoryIdea && (
        <StatusStoryGeneratorModal
          initialTitle={activeStoryIdea.title}
          initialObjective={activeStoryIdea.objective}
          initialBody={activeStoryIdea.body}
          profile={profile}
          onClose={() => setActiveStoryIdea(null)}
          onTrackAction={action => onAction(activeStoryIdea.id, action)}
        />
      )}

      {/* Feedback Modal */}
      {feedbackIdea && (
        <FeedbackModal
          contentIdeaId={feedbackIdea.id}
          contentTitle={feedbackIdea.title}
          onClose={() => setFeedbackIdea(null)}
          onSubmit={async (result, rating, comment) => {
            await onAction(feedbackIdea.id, 'FEEDBACK_SUBMITTED', `Résultat: ${result}`);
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
        plan={subscription?.plan || null}
      />

      {/* Weekly Push Notification Config Modal */}
      <WeeklyNotificationConfigModal
        isOpen={showWeeklyNotifModal}
        onClose={() => {
          setShowWeeklyNotifModal(false);
          setWeeklyNotifConfig(getWeeklyPushConfig());
        }}
        profile={profile}
        ideasCount={totalWeeklyIdeas}
      />
    </div>
  );
};
