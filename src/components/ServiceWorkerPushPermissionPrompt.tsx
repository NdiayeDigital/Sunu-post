import React, { useState, useEffect } from 'react';
import {
  Bell,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  Smartphone,
  ShieldCheck,
  Zap,
  ArrowRight,
  Clock
} from 'lucide-react';
import {
  requestPushPermissionViaServiceWorker,
  getWeeklyPushConfig,
  saveWeeklyPushConfig,
  testWeeklyNotification,
  isServiceWorkerPushSupported,
  DAYS_OF_WEEK
} from '../utils/weeklyNotificationManager';
import { BusinessProfile } from '../types';

interface ServiceWorkerPushPermissionPromptProps {
  profile: BusinessProfile | null;
  ideasCount?: number;
  onOpenConfigModal?: () => void;
  variant?: 'banner' | 'card';
  className?: string;
}

export const ServiceWorkerPushPermissionPrompt: React.FC<ServiceWorkerPushPermissionPromptProps> = ({
  profile,
  ideasCount = 7,
  onOpenConfigModal,
  variant = 'card',
  className = ''
}) => {
  const [permission, setPermission] = useState<NotificationPermission>(() => {
    return typeof Notification !== 'undefined' ? Notification.permission : 'default';
  });
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const config = getWeeklyPushConfig();
    return Boolean(config.permissionPromptDismissed);
  });
  const [isRequesting, setIsRequesting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const businessName = profile?.businessName || 'votre boutique';
  const config = getWeeklyPushConfig();
  const dayName = DAYS_OF_WEEK.find(d => d.value === config.dayOfWeek)?.label || 'Lundi';

  useEffect(() => {
    if (typeof Notification !== 'undefined') {
      setPermission(Notification.permission);
    }
  }, []);

  // If already granted, we show a compact confirmation widget or return null if user wants clean UI
  if (permission === 'granted') {
    // When granted, we don't nag with a big prompt, but we can show an active status badge
    if (variant === 'banner') {
      return null;
    }
    return (
      <div
        id="sw-push-status-card"
        className={`p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-100 flex items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                Service Worker Actif
              </span>
              <span className="text-[11px] text-emerald-200/80">
                Même application fermée
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-0.5">
              Rappel configuré pour chaque <strong className="text-white">{dayName} à {config.preferredTime}</strong> ({ideasCount} publications).
            </p>
          </div>
        </div>

        {onOpenConfigModal && (
          <button
            type="button"
            id="btn-sw-customize-schedule"
            onClick={onOpenConfigModal}
            className="px-3 py-1.5 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 text-xs font-bold text-white transition shrink-0 cursor-pointer flex items-center gap-1"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Modifier l'heure</span>
          </button>
        )}
      </div>
    );
  }

  // If dismissed by user, don't show prompt
  if (isDismissed) {
    return null;
  }

  const handleDismiss = () => {
    setIsDismissed(true);
    const current = getWeeklyPushConfig();
    current.permissionPromptDismissed = true;
    saveWeeklyPushConfig(current);
  };

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    setFeedback(null);

    try {
      const result = await requestPushPermissionViaServiceWorker(businessName);
      setPermission(result.permission);

      if (result.permission === 'granted') {
        setFeedback({
          type: 'success',
          message: `Alertes Service Worker activées ! Vous recevrez vos idées chaque ${dayName} à ${config.preferredTime}, même lorsque l'application est fermée.`
        });
        setTimeout(() => {
          setIsDismissed(true);
        }, 3500);
      } else if (result.permission === 'denied') {
        setFeedback({
          type: 'error',
          message: 'Notifications bloquées dans les paramètres de votre navigateur. Vous pouvez les autoriser via l\'icône de cadenas dans la barre d\'adresse.'
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'Impossible de finaliser la demande. Veuillez réessayer.'
      });
    } finally {
      setIsRequesting(false);
    }
  };

  // Banner variant (for top of Dashboard / Ideas screen)
  if (variant === 'banner') {
    return (
      <aside
        id="sw-push-permission-banner"
        aria-label="Demande d'activation des notifications push via Service Worker"
        className={`p-4 rounded-3xl bg-linear-to-r from-slate-900 via-emerald-950 to-slate-950 border-2 border-amber-400/50 text-white shadow-2xl relative overflow-hidden mb-5 ${className}`}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-2xl bg-amber-400 text-slate-950 shrink-0 mt-0.5 shadow-lg shadow-amber-400/20 animate-pulse">
              <Bell className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                  Service Worker PWA
                </span>
                <span className="text-xs font-bold text-amber-200 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Même lorsque l'application est fermée
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white tracking-tight">
                Recevez vos nouvelles idées de publications chaque semaine
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Autorisez les alertes push pour être prévenu sur votre téléphone chaque {dayName} à {config.preferredTime} dès que vos {ideasCount} nouveaux posts prêts à vendre sont disponibles.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
            <button
              type="button"
              id="btn-sw-push-activate-banner"
              onClick={handleRequestPermission}
              disabled={isRequesting}
              className="flex-1 md:flex-initial px-4 py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-amber-300 hover:from-amber-300 hover:to-amber-200 text-slate-950 text-xs font-black transition cursor-pointer shadow-lg shadow-amber-400/20 flex items-center justify-center gap-2 disabled:opacity-75"
            >
              {isRequesting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Activation en cours...</span>
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5 fill-slate-950" />
                  <span>Activer les alertes push</span>
                </>
              )}
            </button>

            <button
              type="button"
              id="btn-sw-push-dismiss-banner"
              onClick={handleDismiss}
              className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white text-xs font-medium transition cursor-pointer"
            >
              Plus tard
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-3 p-2.5 rounded-xl text-xs flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-200 border border-rose-500/30'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </aside>
    );
  }

  // Card variant (for WeeklyIdeasView or Profile)
  return (
    <div
      id="sw-push-permission-card"
      className={`p-5 sm:p-6 rounded-3xl bg-linear-to-br from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/40 text-white shadow-xl relative overflow-hidden ${className}`}
    >
      <button
        type="button"
        id="btn-sw-push-card-close"
        onClick={handleDismiss}
        aria-label="Fermer la demande de notifications"
        className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white transition cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-4">
        <div className="p-3 rounded-2xl bg-linear-to-br from-amber-400 to-amber-500 text-slate-950 shrink-0 shadow-md">
          <Bell className="w-6 h-6" />
        </div>

        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
              Notifications Push Service Worker
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> En arrière-plan
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
            Soyez prévenu dès l'arrivée de vos nouvelles idées chaque semaine
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Grâce au Service Worker de SunuPost, recevez une notification sur votre smartphone ou ordinateur <strong className="text-amber-300 font-semibold">même lorsque l'application est fermée</strong>, chaque {dayName} à {config.preferredTime}.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 pb-2">
            <div className="flex items-center gap-2 text-xs text-slate-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>100% Sans spam (1 seul rappel / semaine)</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-200">
              <Smartphone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Alerte sur écran de verrouillage</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              id="btn-sw-push-card-activate"
              onClick={handleRequestPermission}
              disabled={isRequesting}
              className="px-5 py-2.5 rounded-2xl bg-linear-to-r from-amber-400 to-amber-300 hover:from-amber-300 hover:to-amber-200 text-slate-950 text-xs sm:text-sm font-black transition cursor-pointer shadow-lg shadow-amber-400/20 flex items-center justify-center gap-2 disabled:opacity-75"
            >
              {isRequesting ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Activation en cours...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>Activer les notifications push</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                </>
              )}
            </button>

            {onOpenConfigModal && (
              <button
                type="button"
                id="btn-sw-push-card-customize"
                onClick={onOpenConfigModal}
                className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-slate-300" />
                <span>Personnaliser l'heure</span>
              </button>
            )}

            <button
              type="button"
              id="btn-sw-push-card-later"
              onClick={handleDismiss}
              className="px-3 py-2 text-xs text-slate-400 hover:text-slate-200 transition cursor-pointer"
            >
              Plus tard
            </button>
          </div>

          {feedback && (
            <div
              className={`mt-3 p-3 rounded-2xl text-xs flex items-center gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-200 border border-rose-500/30'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
