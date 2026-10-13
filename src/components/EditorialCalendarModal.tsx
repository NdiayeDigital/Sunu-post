import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  Check,
  Smartphone,
  Flame,
  ArrowRight,
  RotateCcw,
  Zap,
  Info,
  CalendarDays,
  Target,
  Share2,
  FileDown
} from 'lucide-react';
import { BusinessProfile, EditorialSchedule, EditorialCalendarSlot, DayOfWeek } from '../types';
import {
  SENEGAL_DAYS,
  PEAK_HOURS_SENEGAL,
  getDefaultScheduleForSector
} from '../utils/editorialCalendarDefaults';
import { downloadEditorialCalendarPdf } from '../utils/generateWeeklyPdf';

interface EditorialCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: BusinessProfile | null;
  onSaveSchedule: (schedule: EditorialSchedule) => Promise<void>;
  isFirstTimeOnboarding?: boolean;
}

export const EditorialCalendarModal: React.FC<EditorialCalendarModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveSchedule,
  isFirstTimeOnboarding = false
}) => {
  const [schedule, setSchedule] = useState<EditorialSchedule>(() => {
    if (profile?.editorialSchedule && profile.editorialSchedule.slots?.length > 0) {
      return profile.editorialSchedule;
    }
    return getDefaultScheduleForSector(profile?.sectorId, profile?.userId, profile?.businessName);
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(1);

  useEffect(() => {
    if (isOpen) {
      if (profile?.editorialSchedule && profile.editorialSchedule.slots?.length > 0) {
        setSchedule(profile.editorialSchedule);
      } else {
        setSchedule(getDefaultScheduleForSector(profile?.sectorId, profile?.userId, profile?.businessName));
      }
      setSuccessMessage(null);
      // Select first active day
      const firstActive = profile?.editorialSchedule?.slots.find(s => s.enabled);
      if (firstActive) {
        setSelectedDayNumber(firstActive.dayNumber);
      } else {
        setSelectedDayNumber(1);
      }
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const activeSlotsCount = schedule.slots.filter(s => s.enabled).length;

  // Quick preset handlers
  const handleApplyPreset = (preset: '4days' | '7days' | '3days') => {
    const updatedSlots = schedule.slots.map(s => {
      let enabled = false;
      if (preset === '7days') {
        enabled = true;
      } else if (preset === '4days') {
        // Lun, Mer, Ven, Sam
        enabled = [1, 3, 5, 6].includes(s.dayNumber);
      } else if (preset === '3days') {
        // Lun, Ven, Sam
        enabled = [1, 5, 6].includes(s.dayNumber);
      }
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
      if (s.dayNumber === dayNum) {
        return { ...s, enabled: !s.enabled };
      }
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
      if (s.dayNumber === dayNum) {
        return { ...s, [field]: value };
      }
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

  const currentSelectedSlot = schedule.slots.find(s => s.dayNumber === selectedDayNumber) || schedule.slots[0];

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      await onSaveSchedule(schedule);
      setSuccessMessage('Calendrier éditorial enregistré avec succès ! Vos idées s’adaptent automatiquement.');
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error('Erreur sauvegarde calendrier:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700/80 flex items-center justify-center text-white shadow-inner">
              <CalendarDays className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg text-white leading-tight">
                  {isFirstTimeOnboarding ? 'Configurez Votre Calendrier Éditorial' : 'Mon Calendrier Éditorial Personnalisé'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {activeSlotsCount} jours actifs
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                La plateforme adapte directement vos textes, rappels et idées de vente à votre rythme
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
          {successMessage && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center gap-3 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Quick Presets Bar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>1. Choisissez un rythme ou personnalisez librement</span>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleApplyPreset('4days')}
                className="p-3 rounded-2xl border text-left transition cursor-pointer bg-emerald-50/50 hover:bg-emerald-50 border-emerald-300 group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-emerald-950">Rythme Recommandé</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white">Top Sénégal</span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-tight">
                  <strong>4 jours :</strong> Lundi, Mercredi, Vendredi & Samedi
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleApplyPreset('7days')}
                className="p-3 rounded-2xl border text-left transition cursor-pointer bg-slate-50 hover:bg-slate-100 border-slate-200"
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
                className="p-3 rounded-2xl border text-left transition cursor-pointer bg-slate-50 hover:bg-slate-100 border-slate-200"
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

          {/* Days Selector Ribbon */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              2. Activez ou désactivez les jours de publication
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
                          ? 'border-emerald-700 ring-2 ring-emerald-500/20 bg-emerald-50/60 shadow-xs'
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

          {/* Detailed Configuration for the Selected Day */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                  {currentSelectedSlot.dayNameFr.slice(0, 2)}
                </span>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">
                    Configuration de {currentSelectedSlot.dayNameFr}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {currentSelectedSlot.enabled ? 'Journée active dans votre calendrier' : 'Journée actuellement en pause'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentSelectedSlot.enabled}
                    onChange={() => handleToggleDay(currentSelectedSlot.dayNumber)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-700"></div>
                </label>
              </div>
            </div>

            {currentSelectedSlot.enabled ? (
              <div className="space-y-4 animate-in fade-in">
                {/* Publishing Time Slot */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Heure de publication recommandée</span>
                    </label>
                    <input
                      type="time"
                      value={currentSelectedSlot.timeSlot}
                      onChange={e => handleUpdateSlotField(currentSelectedSlot.dayNumber, 'timeSlot', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {PEAK_HOURS_SENEGAL.map(peak => (
                        <button
                          key={peak.time}
                          type="button"
                          onClick={() => handleUpdateSlotField(currentSelectedSlot.dayNumber, 'timeSlot', peak.time)}
                          className={`text-[10px] font-semibold px-2 py-1 rounded-lg border transition cursor-pointer ${
                            currentSelectedSlot.timeSlot === peak.time
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {peak.time}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Objective */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Objectif commercial du jour</span>
                    </label>
                    <select
                      value={currentSelectedSlot.objective}
                      onChange={e => handleUpdateSlotField(currentSelectedSlot.dayNumber, 'objective', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 outline-hidden focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="vente_directe">🎯 Vente Directe & Commandes Immédiates</option>
                      <option value="urgence_promo">⚡ Urgence & Promo Flash 24h</option>
                      <option value="notoriete">✨ Notoriété & Présentation Qualité</option>
                      <option value="engagement">💬 Engagement, Question & Sondage WhatsApp</option>
                      <option value="fidelisation">⭐ Preuve Sociale & Avis Clients Satisfaits</option>
                    </select>
                    <p className="text-[11px] text-slate-500 mt-1">
                      L'intelligence artificielle adapte les appels à l'action selon cet objectif.
                    </p>
                  </div>
                </div>

                {/* Theme / Subject of the day */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Thématique & Accroche suggérée pour ce jour
                  </label>
                  <input
                    type="text"
                    value={currentSelectedSlot.theme}
                    onChange={e => handleUpdateSlotField(currentSelectedSlot.dayNumber, 'theme', e.target.value)}
                    placeholder="Ex: Nouveauté de la semaine, Spécial Al Jumaa, Promo Flash..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-900 outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Target Channels for this day */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Canaux de diffusion pour {currentSelectedSlot.dayNameFr}</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { key: 'whatsapp', label: 'Statut WhatsApp', badge: 'Priorité #1' },
                      { key: 'instagram', label: 'Instagram', badge: 'Visuel' },
                      { key: 'facebook', label: 'Facebook', badge: 'Large cible' },
                      { key: 'tiktok', label: 'TikTok', badge: 'Virale' }
                    ].map(ch => {
                      const isChecked = currentSelectedSlot.channels.includes(ch.key as any);
                      return (
                        <button
                          key={ch.key}
                          type="button"
                          onClick={() => handleToggleChannelForDay(currentSelectedSlot.dayNumber, ch.key as any)}
                          className={`p-2 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                            isChecked
                              ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <div className="text-[11px] font-bold">{ch.label}</div>
                          {isChecked && <Check className="w-3.5 h-3.5 text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-500 space-y-2">
                <p>Ce jour est désactivé. Vous ne recevrez pas de rappel de publication pour {currentSelectedSlot.dayNameFr}.</p>
                <button
                  type="button"
                  onClick={() => handleToggleDay(currentSelectedSlot.dayNumber)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                >
                  Activer {currentSelectedSlot.dayNameFr}
                </button>
              </div>
            )}
          </div>

          {/* Cultural Events Toggle (Al Jumaa, Magal, Korité, etc.) */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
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
                SunuPost adaptera automatiquement le vendredi en <strong>Spécial Al Jumaa</strong>, ainsi que les périodes de <strong>fins de mois (salaires)</strong>, <strong>Magal</strong>, <strong>Gamou</strong>, <strong>Tabaski</strong> et <strong>Korité</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleApplyPreset('4days')}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Réinitialiser</span>
            </button>

            <button
              type="button"
              id="btn-export-editorial-pdf"
              onClick={() => downloadEditorialCalendarPdf(schedule, profile)}
              className="px-3 sm:px-3.5 py-2 rounded-xl border border-slate-300 hover:border-emerald-600 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
              title="Exporter le calendrier éditorial sous format PDF"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-700" />
              <span>Exporter en PDF</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition cursor-pointer"
            >
              Fermer
            </button>
            <button
              type="button"
              id="btn-save-editorial-calendar"
              disabled={isSubmitting || activeSlotsCount === 0}
              onClick={handleSave}
              className="px-6 py-2.5 rounded-xl bg-[#0B3D2E] hover:bg-[#082a20] text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Application en cours...</span>
              ) : (
                <>
                  <span>Enregistrer mon calendrier</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
