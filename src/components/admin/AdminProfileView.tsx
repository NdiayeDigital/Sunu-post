import React, { useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Key,
  Database,
  Smartphone,
  Sparkles,
  RefreshCw,
  LogOut,
  Activity,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  Layers,
  FileSpreadsheet,
  ExternalLink,
  MessageCircle,
  Wallet
} from 'lucide-react';
import { AuditLog, AnalyticsSummary } from '../../types';
import { LogoSP } from '../LogoSP';
import { exportAuditLogsToCsv, exportAuditLogsToJson } from '../../utils/auditLogger';
import { WaveLogo, WAVE_PAYMENT_URL, WAVE_CLICKABLE_NOTICE } from '../WaveLogo';
import { formatGmtDate } from '../../utils/timezoneHelper';

interface AdminProfileViewProps {
  auditLogs: AuditLog[];
  stats?: AnalyticsSummary | null;
  onLogout?: () => void;
  onRefresh?: () => Promise<void>;
  onNavigateTab?: (tab: string) => void;
}

export const AdminProfileView: React.FC<AdminProfileViewProps> = ({
  auditLogs,
  stats,
  onLogout,
  onRefresh,
  onNavigateTab
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const adminEmail = typeof window !== 'undefined' ? (() => {
    try {
      const s = localStorage.getItem('sunupost_admin_session');
      if (s) {
        const parsed = JSON.parse(s);
        return parsed?.email || parsed?.adminName || parsed?.name || 'admin@sunupost.sn';
      }
    } catch (e) {}
    return 'admin@sunupost.sn';
  })() : 'admin@sunupost.sn';

  const handleManualRefresh = async () => {
    if (onRefresh) {
      setIsRefreshing(true);
      await onRefresh();
      setIsRefreshing(false);
      setSuccessMsg('Données administratives synchronisées avec succès !');
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Success Notification */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 1. Header Card: Super Admin Identity */}
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white border border-slate-700 shadow-xl relative overflow-hidden">
        {/* Background ambient accents */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 z-10">
          <div className="flex items-center gap-4">
            <LogoSP size="lg" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white font-sans">
                  Profil Super Administrateur
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-slate-950 uppercase tracking-wider">
                  Accès Total Root
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Pilotage central de la plateforme SunuPost • Console de Contrôle
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition border border-slate-700 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
              <span>Actualiser</span>
            </button>
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-md cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Déconnexion</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Admin Credentials & System Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Admin Account Credentials Card */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3>Identité du Compte Administrateur</h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="text-slate-500 font-medium">Identifiant de session :</span>
              <span className="font-bold text-slate-900 font-mono">{adminEmail}</span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="text-slate-500 font-medium">Niveau de privilèges :</span>
              <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                SUPER_ADMIN (Maître)
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="text-slate-500 font-medium">Authentification locale :</span>
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                Session chiffrée &amp; active
              </span>
            </div>
          </div>
        </div>

        {/* System & PWA Engine Status Card */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
            <Activity className="w-4 h-4 text-blue-600" />
            <h3>État des Moteurs &amp; Services</h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span className="text-slate-700 font-medium">Générateur IA Gemini</span>
              </div>
              <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                Opérationnel
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                <span className="text-slate-700 font-medium">Mode Application PWA</span>
              </div>
              <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                Service Worker Actif
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-purple-600" />
                <span className="text-slate-700 font-medium">Paiements Wave / OM</span>
              </div>
              <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                Vérification manuelle
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2.5 Config Marchand & Numéro Commercial Wave */}
      <div className="p-5 sm:p-6 rounded-3xl bg-linear-to-br from-emerald-50 via-sky-50 to-white border border-emerald-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Coordonnées Commerciales &amp; Lien Wave Actifs</h3>
              <p className="text-[11px] text-slate-500">Paramètres de contact et d'encaissement déployés sur la plateforme</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold w-fit">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Canaux Opérationnels
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Wave Payment Link */}
          <div className="p-4 rounded-2xl bg-white border border-sky-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sky-950 flex items-center gap-2">
                <WaveLogo size={20} variant="badge" />
                <span>Lien Marchand Wave Officiel</span>
              </span>
              <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
                Paiement direct
              </span>
            </div>
            <p className="font-mono text-[11px] text-slate-700 bg-slate-50 p-2 rounded-xl border border-slate-200 break-all select-all">
              {WAVE_PAYMENT_URL}
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <a
                href={WAVE_PAYMENT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-[#1DC3F4] hover:bg-[#17a5cf] text-white font-bold text-[11px] flex items-center gap-1.5 transition cursor-pointer shadow-sm"
              >
                <WaveLogo size={16} variant="badge" />
                <span>Tester le lien Wave</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(WAVE_PAYMENT_URL)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition cursor-pointer"
              >
                Copier
              </button>
            </div>
            <p className="text-[10px] text-sky-900 font-medium">
              💡 {WAVE_CLICKABLE_NOTICE}
            </p>
          </div>

          {/* WhatsApp Commercial Phone */}
          <div className="p-4 rounded-2xl bg-white border border-emerald-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Numéro Commercial &amp; WhatsApp Direct</span>
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                Support &amp; Ventes
              </span>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900">+221 77 606 45 96</span>
              <span className="text-[11px] text-slate-500 font-mono">(776064596)</span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://wa.me/221776064596"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1.5 transition cursor-pointer"
              >
                <MessageCircle className="w-3 h-3" />
                <span>Ouvrir dans WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText('776064596')}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition cursor-pointer"
              >
                Copier
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Security & Audit Trail Section */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-slate-800" />
              <span>Journal d'Audit &amp; Traçabilité Plateforme</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Historique inaltérable de toutes les opérations administratives et paiements ({auditLogs.length} événements enregistrés).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => exportAuditLogsToCsv(auditLogs)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => exportAuditLogsToJson(auditLogs)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-700" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {/* Quick Log Feed Preview */}
        <div className="space-y-2">
          {auditLogs.slice(0, 5).map(log => (
            <div
              key={log.id}
              className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2.5 truncate">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="font-bold text-slate-900">{log.action}</span>
                <span className="text-slate-500 truncate hidden sm:inline">{log.details}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 text-slate-500 font-mono text-[10px]">
                <Clock className="w-3 h-3 text-emerald-600" />
                <span>{formatGmtDate(log.createdAt, { showTime: true })}</span>
              </div>
            </div>
          ))}
        </div>

        {onNavigateTab && (
          <div className="pt-2 text-center">
            <button
              onClick={() => onNavigateTab('audit')}
              className="text-xs font-bold text-amber-700 hover:text-amber-900 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Accéder à la vue complète du Journal d'Audit</span>
              <span>→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
