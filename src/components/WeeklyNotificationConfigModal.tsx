import React, { useState, useEffect } from 'react';
import {
  Bell,
  Clock,
  Calendar,
  Volume2,
  VolumeX,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Zap,
  Play,
  Check,
  ShieldCheck,
  Info
} from 'lucide-react';
import {
  WeeklyNotificationConfig,
  DAYS_OF_WEEK,
  SUGGESTED_TIMES,
  getWeeklyPushConfig,
  saveWeeklyPushConfig,
  requestPushPermissionViaServiceWorker,
  testWeeklyNotification,
  playWeeklyHarmonicChime,
  isServiceWorkerPushSupported
} from '../utils/weeklyNotificationManager';
import { BusinessProfile } from '../types';

interface WeeklyNotificationConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: BusinessProfile | null;
  ideasCount?: number;
}

export const WeeklyNotificationConfigModal: React.FC<WeeklyNotificationConfigModalProps> = ({
  isOpen,
  onClose,
  profile,
  ideasCount = 7
}) => {
  const [config, setConfig] = useState<WeeklyNotificationConfig>(() => getWeeklyPushConfig());
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [isTesting, setIsTesting] = useState(false);
  const [testSuccess, setTestSuccess] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [customTime, setCustomTime] = useState(config.preferredTime);

  const businessName = profile?.businessName || 'votre boutique';

  useEffect(() => {
    if (isOpen) {
      const current = getWeeklyPushConfig();
      setConfig(current);
      setCustomTime(current.preferredTime);
      if (typeof Notification !== 'undefined') {
        setPermission(Notification.permission);
      }
      setTestSuccess(null);
      setSaveSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const [isRequestingPermission, setIsRequestingPermission] = useState(false);

  const handleRequestPermission = async () => {
    setIsRequestingPermission(true);
    try {
      const result = await requestPushPermissionViaServiceWorker(businessName);
      setPermission(result.permission);
      if (result.permission === 'granted') {
        const updated = getWeeklyPushConfig();
        setConfig(updated);
        playWeeklyHarmonicChime();
        setTestSuccess(`Notifications push Service Worker activées avec succès ! Vous recevrez vos alertes même lorsque l'application est fermée.`);
        setTimeout(() => setTestSuccess(null), 5000);
      }
    } finally {
      setIsRequestingPermission(false);
    }
  };

  const handleDaySelect = (dayValue: number) => {
    setConfig(prev => ({ ...prev, dayOfWeek: dayValue }));
  };

  const handleTimeSelect = (timeStr: string) => {
    setCustomTime(timeStr);
    setConfig(prev => ({ ...prev, preferredTime: timeStr }));
  };

  const handleCustomTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomTime(val);
    setConfig(prev => ({ ...prev, preferredTime: val }));
  };

  const handleTestNotification = async () => {
    setIsTesting(true);
    setTestSuccess(null);

    // If permission is default, request it seamlessly first
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      const p = await Notification.requestPermission();
      setPermission(p);
    }

    const res = await testWeeklyNotification(config, businessName, ideasCount);
    setIsTesting(false);

    const dayName = DAYS_OF_WEEK.find(d => d.value === config.dayOfWeek)?.label || 'Lundi';
    if (res.nativeSent) {
      setTestSuccess(`Notification système envoyée pour chaque ${dayName} à ${config.preferredTime} ! Regardez le haut de votre écran ou votre centre de notifications.`);
    } else {
      setTestSuccess(`Notification de test déclenchée avec succès (Alerte sonore et visuelle active pour chaque ${dayName} à ${config.preferredTime}).`);
    }

    setTimeout(() => {
      setTestSuccess(null);
    }, 6000);
  };

  const handleSave = () => {
    saveWeeklyPushConfig(config);
    if (config.soundEnabled) {
      playWeeklyHarmonicChime();
    }
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1100);
  };

  const selectedDayLabel = DAYS_OF_WEEK.find(d => d.value === config.dayOfWeek)?.label || 'Lundi';

  return (
    <div
      id="weekly-notification-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="weekly-notification-modal"
        className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header with gradient */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white p-5 sm:p-6 relative">
          <button
            id="btn-close-weekly-notification-modal"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-400 text-amber-950 rounded-2xl shadow-md shrink-0">
              <Bell className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  Rappels Hebdomadaires
                </span>
                <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Idées fraîches
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight mt-0.5">
                Notifications Push Locales
              </h2>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Ne manquez jamais le début de semaine. Soyez alerté dès que vos {ideasCount} nouvelles publications sont prêtes.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto text-slate-800">
          {/* Main Activation Toggle */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <label htmlFor="toggle-weekly-notif" className="text-sm font-bold text-emerald-950 block cursor-pointer">
                Activer les rappels hebdomadaires
              </label>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Rappel automatique sur cet appareil chaque semaine pour découvrir votre nouveau planning.
              </p>
            </div>
            <button
              id="toggle-weekly-notif"
              type="button"
              role="switch"
              aria-checked={config.enabled}
              onClick={() => setConfig(prev => ({ ...prev, enabled: !prev.enabled }))}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                config.enabled ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  config.enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* System Push Permission Status Box via Service Worker */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-slate-700" />
                <span className="text-xs font-bold text-slate-900">
                  Service Worker & Notifications Push
                </span>
              </div>
              {permission === 'granted' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Actif (Même fermé)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-700" /> À autoriser
                </span>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {permission === 'granted'
                ? '✅ Le Service Worker est prêt. Vous recevrez une alerte directe sur votre écran de verrouillage même si SunuPost est totalement fermé.'
                : 'Pour recevoir vos 7 idées de vente chaque semaine même lorsque SunuPost est fermé, activez les notifications push via le Service Worker.'}
            </p>

            {permission !== 'granted' && (
              <button
                id="btn-request-push-perm"
                type="button"
                onClick={handleRequestPermission}
                disabled={isRequestingPermission}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
              >
                {isRequestingPermission ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Enregistrement du Service Worker...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-200" />
                    <span>Activer via le Service Worker (Même appli fermée)</span>
                  </>
                )}
              </button>
            )}
          </div>

          {config.enabled && (
            <>
              {/* Day of Week Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-700" />
                    <span>Jour de rappel hebdomadaire :</span>
                  </label>
                  <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Chaque {selectedDayLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DAYS_OF_WEEK.map(d => {
                    const isSelected = config.dayOfWeek === d.value;
                    return (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => handleDaySelect(d.value)}
                        className={`p-2.5 rounded-xl text-left transition-all border cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-md ring-2 ring-emerald-400/30'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold">{d.label}</span>
                          {d.value === 1 && (
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                              isSelected ? 'bg-amber-400 text-slate-950' : 'bg-amber-100 text-amber-900'
                            }`}>
                              Top
                            </span>
                          )}
                        </div>
                        <span className={`block text-[10px] mt-0.5 line-clamp-1 ${
                          isSelected ? 'text-emerald-100' : 'text-slate-500'
                        }`}>
                          {d.value === 1 ? 'Recommandé' : d.value === 5 ? 'Vendredi saint' : 'Semaine'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-700" />
                    <span>Heure du rappel :</span>
                  </label>
                  <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                    {config.preferredTime}
                  </span>
                </div>

                {/* Suggested Time Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_TIMES.map(st => {
                    const isSelected = config.preferredTime === st.time;
                    return (
                      <button
                        key={st.time}
                        type="button"
                        onClick={() => handleTimeSelect(st.time)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                        title={st.hint}
                      >
                        {st.time}
                        {st.time === '08:30' && ' ★'}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Time Input */}
                <div className="pt-1 flex items-center gap-2">
                  <span className="text-xs text-slate-500">Ou heure personnalisée :</span>
                  <input
                    type="time"
                    id="weekly-notif-time-input"
                    value={customTime}
                    onChange={handleCustomTimeChange}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-mono font-bold bg-white text-slate-800 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {/* Audio & Vibration Preferences */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <span className="text-xs font-bold text-slate-900 block">
                  Effets sonores & alertes physiques
                </span>

                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={config.soundEnabled}
                      onChange={(e) => {
                        setConfig(prev => ({ ...prev, soundEnabled: e.target.checked }));
                        if (e.target.checked) playWeeklyHarmonicChime();
                      }}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                    />
                    <div className="flex items-center gap-1.5">
                      {config.soundEnabled ? (
                        <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>Carillon harmonieux SunuPost</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={config.vibrateEnabled}
                      onChange={(e) => setConfig(prev => ({ ...prev, vibrateEnabled: e.target.checked }))}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                    />
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-600" />
                      <span>Vibration smartphone</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Realistic Push Preview (Mock Mobile Card) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <span>Aperçu de votre notification push</span>
                  <span>Écran smartphone</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900 text-white shadow-md border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-md bg-emerald-500 flex items-center justify-center text-slate-950 font-black text-[9px]">
                        S
                      </div>
                      <span className="font-bold text-slate-200">SunuPost Sénégal</span>
                      <span>•</span>
                      <span>{selectedDayLabel} {config.preferredTime}</span>
                    </div>
                    <span className="text-[10px]">maintenant</span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <span>🇸🇳 Nouvelles idées de la semaine prêtes !</span>
                    </h4>
                    <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">
                      Vos {ideasCount} publications calibrées pour {businessName} sont disponibles. Postez tôt pour capter les acheteurs WhatsApp !
                    </p>
                  </div>

                  <div className="pt-1 border-t border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-400 font-bold">Toucher pour ouvrir les idées</span>
                    <span className="text-slate-400 text-[10px]">sunupost.sn</span>
                  </div>
                </div>
              </div>

              {/* Instant Test Button */}
              <button
                id="btn-test-weekly-notification"
                type="button"
                onClick={handleTestNotification}
                disabled={isTesting}
                className="w-full py-2.5 px-4 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <Play className="w-4 h-4 text-amber-700 fill-amber-700" />
                <span>
                  {isTesting ? 'Envoi en cours...' : 'Tester la notification locale maintenant'}
                </span>
              </button>
            </>
          )}

          {/* Test feedback toast */}
          {testSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-medium flex items-start gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <strong className="font-bold block">🔔 Test réussi !</strong>
                <span>{testSuccess}</span>
              </div>
            </div>
          )}

          {/* Save feedback toast */}
          {saveSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-white" />
              <span>Configuration enregistrée avec succès ! Vos rappels hebdomadaires sont programmés.</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            Fermer
          </button>

          <button
            id="btn-save-weekly-notification-config"
            type="button"
            onClick={handleSave}
            className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Enregistrer la configuration</span>
          </button>
        </div>
      </div>
    </div>
  );
};
