import React from 'react';
import { Bell, Sparkles, ArrowRight, X } from 'lucide-react';
import { InAppNotificationAlert } from '../hooks/useWeeklyNotifications';

interface WeeklyNotificationBannerProps {
  alert: InAppNotificationAlert | null;
  onDismiss: () => void;
  onNavigateToIdeas: () => void;
}

export const WeeklyNotificationBanner: React.FC<WeeklyNotificationBannerProps> = ({
  alert,
  onDismiss,
  onNavigateToIdeas
}) => {
  if (!alert) return null;

  return (
    <aside
      aria-label="Notification d'idées de publications hebdomadaires"
      id="weekly-notification-active-banner"
      className="p-3.5 sm:p-4 rounded-3xl bg-linear-to-r from-emerald-900 via-teal-900 to-slate-950 text-white shadow-xl border border-amber-400/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-3 mb-5"
    >
      <div className="flex items-start gap-3">
        <div className="p-2.5 rounded-2xl bg-amber-400 text-slate-950 shrink-0 mt-0.5 sm:mt-0 shadow-md">
          <Bell className="w-5 h-5 animate-bounce" />
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
              Rappel Hebdomadaire
            </span>
            <span className="text-xs font-bold text-amber-200 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Nouvelles Idées Prêtes
            </span>
          </div>
          <p className="text-xs text-slate-100 font-medium leading-relaxed max-w-2xl">
            {alert.body}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
        <button
          type="button"
          id="btn-banner-view-weekly-ideas"
          onClick={() => {
            onDismiss();
            onNavigateToIdeas();
          }}
          className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition cursor-pointer shadow-md flex items-center justify-center gap-1.5"
        >
          <span>Consulter le planning</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          id="btn-banner-dismiss-weekly"
          onClick={onDismiss}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition cursor-pointer"
          title="Masquer"
          aria-label="Masquer la notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
