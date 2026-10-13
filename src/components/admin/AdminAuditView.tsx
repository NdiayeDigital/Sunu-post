import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  Clock,
  Activity,
  UserCheck,
  Lock,
  Calendar,
  Download,
  FileSpreadsheet,
  FileCode,
  Sparkles,
  Key,
  Users,
  CreditCard,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Eye,
  X
} from 'lucide-react';
import { AuditLog } from '../../types';
import { formatGmtDate } from '../../utils/timezoneHelper';
import {
  StoredAuditLog,
  AuditCategory,
  filterAuditLogs,
  calculateAuditStats,
  exportAuditLogsToCsv,
  exportAuditLogsToJson
} from '../../utils/auditLogger';

interface AdminAuditViewProps {
  auditLogs: AuditLog[];
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const AdminAuditView: React.FC<AdminAuditViewProps> = ({
  auditLogs,
  onRefresh,
  isLoading = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedRole, setSelectedRole] = useState<string>('ALL');
  const [selectedTimeRange, setSelectedTimeRange] = useState<'ALL' | 'TODAY' | 'WEEK' | 'MONTH'>('ALL');
  const [selectedLogForDetails, setSelectedLogForDetails] = useState<StoredAuditLog | null>(null);

  // Cast incoming audit logs to StoredAuditLog format
  const typedLogs: StoredAuditLog[] = useMemo(() => {
    return auditLogs.map(log => {
      const stored = log as StoredAuditLog;
      if (!stored.category) {
        const act = log.action.toUpperCase();
        if (act.includes('LOGIN') || act.includes('LOGOUT') || act.includes('AUTH') || act.includes('REGISTER')) {
          stored.category = 'AUTH';
        } else if (act.includes('PLAN') || act.includes('SUB') || act.includes('ABONNEMENT') || act.includes('UPGRADE')) {
          stored.category = 'SUBSCRIPTION';
        } else if (act.includes('PAY') || act.includes('WAVE') || act.includes('ORANGE')) {
          stored.category = 'PAYMENT';
        } else if (act.includes('IDEA') || act.includes('CONTENT') || act.includes('AI')) {
          stored.category = 'CONTENT';
        } else if (act.includes('BATCH') || act.includes('ADMIN') || act.includes('CATEGORY')) {
          stored.category = 'ADMIN_ACTION';
        } else {
          stored.category = 'SECURITY';
        }
      }
      if (!stored.actorRole) {
        stored.actorRole = (log.actorEmail && log.actorEmail.includes('admin')) || log.action.includes('ADMIN')
          ? 'ADMIN'
          : 'ENTREPRENEUR';
      }
      return stored;
    });
  }, [auditLogs]);

  // Statistics for KPIs
  const stats = useMemo(() => calculateAuditStats(typedLogs), [typedLogs]);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return filterAuditLogs(typedLogs, {
      searchTerm,
      category: selectedCategory,
      actorRole: selectedRole,
      dateRange: selectedTimeRange
    });
  }, [typedLogs, searchTerm, selectedCategory, selectedRole, selectedTimeRange]);

  const getCategoryBadge = (category?: AuditCategory) => {
    switch (category) {
      case 'AUTH':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Key className="w-3 h-3" />
            <span>Connexion & Session</span>
          </span>
        );
      case 'SUBSCRIPTION':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CreditCard className="w-3 h-3" />
            <span>Abonnement</span>
          </span>
        );
      case 'CONTENT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            <Sparkles className="w-3 h-3" />
            <span>Idées & Contenus</span>
          </span>
        );
      case 'PAYMENT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
            <Activity className="w-3 h-3" />
            <span>Paiement Wave/OM</span>
          </span>
        );
      case 'ADMIN_ACTION':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
            <ShieldCheck className="w-3 h-3" />
            <span>Opération Admin</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            <Lock className="w-3 h-3" />
            <span>Système & Sécurité</span>
          </span>
        );
    }
  };

  const getActorBadge = (role?: 'ADMIN' | 'ENTREPRENEUR' | 'SYSTEM') => {
    if (role === 'ADMIN') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-900 text-amber-400 font-mono">
          ADMIN
        </span>
      );
    }
    if (role === 'ENTREPRENEUR') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-700 font-mono">
          COMMERÇANT
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-50 text-blue-800 font-mono">
        SYSTÈME
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner with Read-Only Notice */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Console Super Admin • Platform Audit</span>
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                <Lock className="w-3 h-3" />
                <span>Lecture Seule • Journal Inaltérable</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Journal d'Audit de la Plateforme (Platform Audit)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Surveillance complète et traçabilité inviolable de toutes les activités : connexions et sessions, changements d'abonnements, validations de paiements et générations d'idées de publications.
            </p>
          </div>

          {/* Export and Refresh Action Tools */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isLoading}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 border border-slate-700 transition cursor-pointer disabled:opacity-50"
                title="Actualiser les journaux"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
                <span className="hidden sm:inline">Actualiser</span>
              </button>
            )}

            <button
              onClick={() => exportAuditLogsToCsv(filteredLogs)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md flex items-center gap-2 transition cursor-pointer active:scale-95"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Exporter CSV</span>
            </button>

            <button
              onClick={() => exportAuditLogsToJson(filteredLogs)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 shadow-md flex items-center gap-2 transition cursor-pointer active:scale-95"
            >
              <FileCode className="w-3.5 h-3.5 text-amber-400" />
              <span>Exporter JSON</span>
            </button>
          </div>
        </div>

        {/* Ambient glow */}
        <div className="absolute -right-10 -bottom-10 w-80 h-80 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
      </div>

      {/* 2. High-Contrast KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Events */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Total Événements Audit</span>
            <span className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <Activity className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">
            {stats.totalLogs}
          </div>
          <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Traçabilité 100% active</span>
          </div>
        </div>

        {/* KPI 2: Auth & Logins */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Connexions & Sessions</span>
            <span className="p-2 rounded-xl bg-blue-50 text-blue-700">
              <Key className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-blue-900 tracking-tight">
            {stats.authCount}
          </div>
          <div className="text-[11px] font-semibold text-blue-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <Users className="w-3.5 h-3.5" />
            <span>{stats.uniqueActorsCount} comptes distincts</span>
          </div>
        </div>

        {/* KPI 3: Subscriptions & Billing */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Abonnements & Forfaits</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-emerald-800 tracking-tight">
            {stats.subCount}
          </div>
          <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Upgrades & attributions</span>
          </div>
        </div>

        {/* KPI 4: Content & AI Generations */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Idées & Contenus</span>
            <span className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-purple-900 tracking-tight">
            {stats.contentCount}
          </div>
          <div className="text-[11px] font-semibold text-purple-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <Layers className="w-3.5 h-3.5" />
            <span>Créations & IA Gemini</span>
          </div>
        </div>
      </div>

      {/* 3. Search & Multi-Criteria Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par action, acteur, entité (ex: LOGIN, Wave, Fatou, Mode)..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-400 font-medium"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Role Filter */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <select
              value={selectedRole}
              onChange={e => setSelectedRole(e.target.value)}
              className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 cursor-pointer w-full md:w-auto"
            >
              <option value="ALL">Tous les rôles</option>
              <option value="ADMIN">Super Administrateur</option>
              <option value="ENTREPRENEUR">Commerçants</option>
              <option value="SYSTEM">Système</option>
            </select>

            {/* Time Filter */}
            <select
              value={selectedTimeRange}
              onChange={e => setSelectedTimeRange(e.target.value as any)}
              className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 cursor-pointer w-full md:w-auto"
            >
              <option value="ALL">Toutes les dates</option>
              <option value="TODAY">Aujourd'hui</option>
              <option value="WEEK">7 derniers jours</option>
              <option value="MONTH">30 derniers jours</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 border-t border-slate-100">
          {[
            { id: 'ALL', label: 'Tous les événements' },
            { id: 'AUTH', label: 'Connexions & Sessions' },
            { id: 'SUBSCRIPTION', label: 'Abonnements & Forfaits' },
            { id: 'CONTENT', label: 'Idées & Contenus' },
            { id: 'PAYMENT', label: 'Paiements & Wave/OM' },
            { id: 'ADMIN_ACTION', label: 'Opérations Admin' },
            { id: 'SECURITY', label: 'Sécurité & Système' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Read-Only Audit Log Feed / Table */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 text-sm">
              Entrées du Journal ({filteredLogs.length})
            </span>
            <span className="text-[11px] font-semibold text-slate-400">
              (Lecture seule inaltérable)
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            Tri : Plus récent en premier
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="font-bold text-slate-800 text-sm">Aucun événement d'audit trouvé</div>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Modifiez vos filtres de recherche ou sélectionnez une autre catégorie pour consulter l'historique d'audit.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredLogs.map(log => (
              <div
                key={log.id}
                className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {getCategoryBadge(log.category)}
                    {getActorBadge(log.actorRole)}
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {log.action}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                      ID: {log.id.slice(0, 10)}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-slate-700 leading-relaxed">
                    {log.details}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 font-mono">
                    <span>
                      <strong className="text-slate-600">Acteur :</strong> {log.actorEmail || log.actorId}
                    </span>
                    {log.entityType && (
                      <span>
                        <strong className="text-slate-600">Entité :</strong> {log.entityType} ({log.entityId})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center md:flex-col md:items-end justify-between gap-2 shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-slate-100">
                  <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{formatGmtDate(log.createdAt, { showTime: true })}</span>
                  </div>

                  <button
                    onClick={() => setSelectedLogForDetails(log)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Détails</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Read-Only Detailed Inspection Modal */}
      {selectedLogForDetails && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-slate-900 text-amber-400">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-black text-slate-900 text-base">
                    Inspection de l'Événement d'Audit
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    ID : {selectedLogForDetails.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedLogForDetails(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Action</div>
                  <div className="font-bold text-slate-900 mt-0.5">{selectedLogForDetails.action}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Date & Heure</div>
                  <div className="font-mono text-slate-800 mt-0.5">
                    {formatGmtDate(selectedLogForDetails.createdAt, { showTime: true })}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Acteur</div>
                  <div className="font-mono text-slate-800 mt-0.5">
                    {selectedLogForDetails.actorEmail || selectedLogForDetails.actorId}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Rôle Acteur</div>
                  <div className="mt-0.5">{getActorBadge(selectedLogForDetails.actorRole)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Type d'Entité</div>
                  <div className="font-mono text-slate-800 mt-0.5">
                    {selectedLogForDetails.entityType || 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">ID Entité</div>
                  <div className="font-mono text-slate-800 mt-0.5">
                    {selectedLogForDetails.entityId || 'N/A'}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold text-slate-600 mb-1">Description Détaillée</div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-slate-800 leading-relaxed font-medium">
                  {selectedLogForDetails.details}
                </div>
              </div>

              {selectedLogForDetails.metadata && Object.keys(selectedLogForDetails.metadata).length > 0 && (
                <div>
                  <div className="text-[11px] font-bold text-slate-600 mb-1">Métadonnées JSON Brutes (Lecture Seule)</div>
                  <pre className="p-3.5 rounded-2xl bg-slate-900 text-amber-300 font-mono text-[11px] overflow-x-auto">
                    {JSON.stringify(selectedLogForDetails.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedLogForDetails(null)}
                className="px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
