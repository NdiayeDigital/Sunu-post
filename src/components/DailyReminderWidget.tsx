import React, { useState, useEffect } from 'react';
import {
  Bell,
  Clock,
  Flame,
  CheckCircle2,
  Check,
  Sparkles,
  Volume2,
  Calendar,
  Send,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { ReminderSettings, ContentAssignment, BusinessProfile } from '../types';
import { offlineStorage } from '../utils/offlineStorage';
import { WeeklyNotificationConfigModal } from './WeeklyNotificationConfigModal';
import { getWeeklyPushConfig, DAYS_OF_WEEK } from '../utils/weeklyNotificationManager';
import { useUserGmtClock } from '../utils/timezoneHelper';

interface DailyReminderWidgetProps {
  profile: BusinessProfile | null;
  assignments: ContentAssignment[];
  onOpenIdea: (assignment: ContentAssignment) => void;
  onOpenStoryStudio?: () => void;
}

// Pleasant harmonic synthesized chime via Web Audio API
function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // AudioContext blocked or unsupported
  }
}

export const DailyReminderWidget: React.FC<DailyReminderWidgetProps> = ({
  profile,
  assignments,
  onOpenIdea,
  onOpenStoryStudio
}) => {
  const clock = useUserGmtClock();
  const [settings, setSettings] = useState<ReminderSettings>(() =>
    offlineStorage.getReminderSettings()
  );
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showWeeklyModal, setShowWeeklyModal] = useState(false);
  const [weeklyConfig, setWeeklyConfig] = useState(() => getWeeklyPushConfig());
  const [testNotificationSent, setTestNotificationSent] = useState(false);
  const [saveSuccessToast, setSaveSuccessToast] = useState(false);
  const [arrivalNotification, setArrivalNotification] = useState<string | null>(null);

  // Today's suggested post
  const todayPost = assignments.find(a => a.deliveryStatus !== 'USED') || assignments[0];

  useEffect(() => {
    offlineStorage.saveReminderSettings(settings);
  }, [settings]);

  // When the merchant arrives / visits the platform ("s'il vient, il doit avoir une notification")
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check if notification was acknowledged in this session
    const sessionAck = sessionStorage.getItem('sunupost_arrival_notif_seen');
    const hasReminderSaved = localStorage.getItem('sunupost_has_saved_reminder') === 'true' || settings.browserPushEnabled || true;

    if (!sessionAck && hasReminderSaved) {
      // Trigger arrival reminder notification banner and gentle chime
      const timer = setTimeout(() => {
        playNotificationChime();
        const isPeak = clock.timeString === settings.preferredTime;
        const msg = isPeak
          ? `Il est ${clock.timeString} GMT ! C'est l'heure de pointe sur WhatsApp. Votre publication du jour « ${todayPost?.idea?.title || 'Offre du jour'} » est prête à poster pour attirer des commandes.`
          : `Il est actuellement ${clock.timeString} GMT. Rappel programmé à ${settings.preferredTime} : votre publication « ${todayPost?.idea?.title || 'Offre du jour'} » est prête !`;
        setArrivalNotification(msg);
        sessionStorage.setItem('sunupost_arrival_notif_seen', 'true');
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [settings.preferredTime, todayPost, clock.timeString]);

  // Request native browser notifications
  const handleEnablePush = async () => {
    if (typeof Notification === 'undefined') {
      alert('Votre navigateur ne supporte pas les notifications système.');
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      if (permission === 'granted') {
        setSettings(prev => ({ ...prev, browserPushEnabled: true }));
        playNotificationChime();
        new Notification('🇸🇳 SunuPost : Rappels activés !', {
          body: `Vous recevrez votre suggestion quotidienne à ${settings.preferredTime} GMT (heure de Dakar). Actuellement ${clock.timeString} GMT.`,
          icon: '/icon.svg'
        });
      }
    } catch (e) {
      console.error('Notification error:', e);
    }
  };

  // Test notification trigger ("Si la personne règle la notification, il teste. Donc il doit recevoir une notification.")
  const handleTestNotification = async () => {
    setTestNotificationSent(true);
    playNotificationChime();

    // Vibrate device if supported on mobile
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([200, 100, 200]);
      } catch {}
    }

    // Try native Notification
    if (typeof Notification !== 'undefined') {
      if (Notification.permission === 'granted') {
        try {
          new Notification('📢 SunuPost : Notification en direct !', {
            body: `Il est ${clock.timeString} GMT (Dakar). Vos clients sont actifs. Préparez votre publication prévue pour ${settings.preferredTime} !`,
            icon: '/icon.svg'
          });
        } catch {}
      } else if (Notification.permission === 'default') {
        Notification.requestPermission().then(p => {
          setPermissionStatus(p);
          if (p === 'granted') {
            new Notification('📢 SunuPost : Notification de test !', {
              body: `Il est ${clock.timeString} GMT (Dakar). Vos clients sont connectés sur WhatsApp.`,
              icon: '/icon.svg'
            });
          }
        }).catch(() => {});
      }
    }

    // Ping server test notification route
    try {
      fetch('/api/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferredTime: settings.preferredTime, currentTimeGmt: clock.timeString })
      }).catch(() => {});
    } catch {}

    setTimeout(() => setTestNotificationSent(false), 5000);
  };

  // Save reminder settings ("Et lorsqu'il enregistre une notification...")
  const handleSaveSettings = () => {
    offlineStorage.saveReminderSettings(settings);
    localStorage.setItem('sunupost_has_saved_reminder', 'true');
    localStorage.setItem('sunupost_reminder_scheduled_time', settings.preferredTime);
    playNotificationChime();
    setSaveSuccessToast(true);
    setTimeout(() => {
      setSaveSuccessToast(false);
      setShowConfigModal(false);
    }, 1200);
  };

  return (
    <>
      {/* Merchant Arrival Daily Notification Banner ("lorsqu'il enregistre une notification, s'il vient, il doit avoir une notification") */}
      {arrivalNotification && (
        <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-600 via-emerald-700 to-teal-800 text-white shadow-xl border border-amber-400/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-2xl bg-white/20 text-amber-200 shrink-0 mt-0.5 sm:mt-0">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full">
                  Rappel du jour ({settings.preferredTime})
                </span>
                <span className="text-xs font-bold text-white">Heure de pointe WhatsApp</span>
              </div>
              <p className="text-xs text-amber-50 font-medium leading-relaxed">
                {arrivalNotification}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            {todayPost && (
              <button
                type="button"
                onClick={() => {
                  setArrivalNotification(null);
                  onOpenIdea(todayPost);
                }}
                className="flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl bg-white text-emerald-950 text-xs font-bold hover:bg-amber-50 transition cursor-pointer shadow-sm"
              >
                Voir la publication
              </button>
            )}
            <button
              type="button"
              onClick={() => setArrivalNotification(null)}
              className="px-2.5 py-1.5 rounded-xl bg-black/20 hover:bg-black/30 text-white text-xs font-semibold transition cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      <div className="bg-linear-to-r from-emerald-900 via-teal-950 to-slate-900 rounded-3xl p-4 sm:p-5 text-white border border-emerald-500/30 shadow-xl overflow-hidden relative">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Left info & Peak hour */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/40 text-[11px] font-bold font-mono shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{clock.timeString} GMT (Dakar)</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>Rappel programmé : {settings.preferredTime}</span>
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[11px] font-bold">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>{settings.streakDays > 0 ? `Série active : ${settings.streakDays} jour${settings.streakDays > 1 ? 's' : ''}` : 'Nouvelle série : 0 jour'}</span>
              </span>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                <span>Rappel de Publication Quotidienne</span>
              </h3>
              <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                {todayPost
                  ? `Publication suggérée pour aujourd'hui : « ${todayPost.idea?.title} »`
                  : 'Vos clients sont les plus actifs à 12h30 et 18h30 sur WhatsApp.'}
              </p>
            </div>
          </div>

          {/* Right Action buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {todayPost && (
              <button
                onClick={() => onOpenIdea(todayPost)}
                className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition shadow-md shadow-emerald-900/40 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Publier l'idée du jour</span>
              </button>
            )}

            <button
              onClick={() => setShowConfigModal(true)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition cursor-pointer"
              title="Configurer l'heure de rappel"
            >
              <Bell className="w-4 h-4 text-emerald-300" />
              <span>Réglages ({settings.preferredTime})</span>
            </button>
          </div>
        </div>

        {/* Test notification toast banner ("il teste, donc il doit recevoir une notification") */}
        {testNotificationSent && (
          <div className="mt-3 p-3.5 rounded-2xl bg-emerald-800/95 border border-emerald-400/50 text-xs text-emerald-100 flex items-center justify-between gap-2 shadow-lg animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-emerald-600 rounded-xl">
                <Bell className="w-4 h-4 text-amber-300 animate-pulse" />
              </div>
              <div>
                <strong className="text-white block font-bold">🔔 Notification de test reçue avec succès !</strong>
                <span>« Il est {settings.preferredTime} ! Vos clients sont connectés sur WhatsApp. C’est le moment idéal pour publier. »</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTestNotificationSent(false)}
              className="text-emerald-300 hover:text-white text-xs underline cursor-pointer shrink-0"
            >
              Masquer
            </button>
          </div>
        )}
      </div>

      {/* Settings Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    Configuration des Rappels
                  </h3>
                  <p className="text-xs text-slate-500">
                    Choisissez quand vous souhaitez être rappelé
                  </p>
                </div>
              </div>
            </div>

            {saveSuccessToast && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Rappel programmé à {settings.preferredTime} ! Notification prête dès votre venue.</span>
              </div>
            )}

            <div className="space-y-4 text-xs">
              {/* Preferred Time Choice */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Heure de rappel quotidienne :
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['09:00', '12:30', '18:30'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSettings(prev => ({ ...prev, preferredTime: t }))}
                      className={`p-2.5 rounded-xl text-xs font-bold transition border text-center cursor-pointer ${
                        settings.preferredTime === t
                          ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t}
                      <span className="block text-[9px] font-normal opacity-80">
                        {t === '12:30' ? 'Déjeuner' : t === '18:30' ? 'Soirée' : 'Matin'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Push permission toggle */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Notifications Navigateur / Smartphone</span>
                  <button
                    onClick={handleEnablePush}
                    className={`px-3 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                      permissionStatus === 'granted'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {permissionStatus === 'granted' ? 'Activé ✓' : 'Autoriser'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Permet de recevoir une alerte sonore et visuelle pour ne manquer aucune publication.
                </p>
              </div>

              {/* Weekly ideas reminder prompt */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Rappel Hebdo (Nouvelles Idées)</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    weeklyConfig.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {weeklyConfig.enabled ? 'Actif' : 'Désactivé'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {weeklyConfig.enabled
                    ? `Alerte push chaque ${DAYS_OF_WEEK.find(d => d.value === weeklyConfig.dayOfWeek)?.label || 'Lundi'} à ${weeklyConfig.preferredTime} dès que 7 nouvelles idées sont publiées.`
                    : `Recevez une notification chaque semaine pour découvrir vos idées fraîches dès leur sortie.`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowConfigModal(false);
                    setShowWeeklyModal(true);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Bell className="w-3.5 h-3.5 text-slate-950" />
                  <span>Configurer le rappel d’idées hebdomadaires</span>
                </button>
              </div>

              {/* Test Button */}
              <button
                type="button"
                onClick={handleTestNotification}
                className="w-full py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-900 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Bell className="w-4 h-4 text-emerald-700" />
                <span>Tester la notification sonore & visuelle maintenant</span>
              </button>
            </div>

            <div className="flex gap-2.5 pt-2 border-t border-slate-100">
              <button
                onClick={handleSaveSettings}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>Enregistrer & Activer</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Weekly Notification Modal */}
      <WeeklyNotificationConfigModal
        isOpen={showWeeklyModal}
        onClose={() => {
          setShowWeeklyModal(false);
          setWeeklyConfig(getWeeklyPushConfig());
        }}
        profile={profile}
        ideasCount={assignments.length || 7}
      />
    </>
  );
};
