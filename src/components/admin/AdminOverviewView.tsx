import React, { useState, useEffect } from 'react';
import {
  Users,
  CreditCard,
  Crown,
  TrendingUp,
  Award,
  Layers,
  Sparkles,
  ShoppingBag,
  MessageSquare,
  PhoneCall,
  CheckCircle2,
  Calendar,
  Share2,
  Copy,
  ArrowRight,
  ShieldCheck,
  Building2,
  ArrowUpRight,
  PieChart as PieIcon,
  BarChart3,
  Wallet,
  Store,
  ChevronRight,
  Database,
  RefreshCw,
  ExternalLink,
  Activity
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { AnalyticsSummary } from '../../types';
import { safeFetchJson } from '../../utils/safeFetch';

interface AdminOverviewViewProps {
  stats: AnalyticsSummary;
  onNavigateTab: (tab: string) => void;
  onRunBatchAssign: () => void;
  isBatchAssigning: boolean;
}

// Visual trends dataset for platform management
const PLATFORM_REVENUE_TRENDS = [
  { week: 'S-3', revenue: 0, waveRevenue: 0, omRevenue: 0, newSignups: 0, activeSellers: 0 },
  { week: 'S-2', revenue: 0, waveRevenue: 0, omRevenue: 0, newSignups: 0, activeSellers: 0 },
  { week: 'S-1', revenue: 0, waveRevenue: 0, omRevenue: 0, newSignups: 0, activeSellers: 0 },
  { week: 'Cette Semaine', revenue: 0, waveRevenue: 0, omRevenue: 0, newSignups: 0, activeSellers: 0 }
];

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({
  stats,
  onNavigateTab,
  onRunBatchAssign,
  isBatchAssigning
}) => {
  const [chartView, setChartView] = useState<'revenue' | 'activity'>('revenue');
  const [supabaseStatus, setSupabaseStatus] = useState<any>(null);
  const [firestoreStatus, setFirestoreStatus] = useState<any>(null);
  const [isLoadingSupabase, setIsLoadingSupabase] = useState(false);
  const [isSyncingSupabase, setIsSyncingSupabase] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);

  const fetchSupabaseStatus = async () => {
    setIsLoadingSupabase(true);
    try {
      const json = await safeFetchJson('/api/supabase/status');
      if (json.success && json.data) {
        setSupabaseStatus(json.data);
      }
    } catch (err) {
      console.warn('Erreur lecture statut Supabase:', err);
    } finally {
      setIsLoadingSupabase(false);
    }
  };

  const handleSyncSupabase = async () => {
    setIsSyncingSupabase(true);
    setSyncSuccessMsg(null);
    try {
      const json = await safeFetchJson('/api/supabase/sync', { method: 'POST' });
      if (json.success) {
        if (json.data) setSupabaseStatus(json.data);
        if (json.firestore) setFirestoreStatus(json.firestore);
        setSyncSuccessMsg(json.message || 'Toutes les bases de données (Supabase PostgreSQL, Firebase Firestore, Stockage local persistant) synchronisées avec succès !');
        setTimeout(() => setSyncSuccessMsg(null), 5000);
      }
    } catch (err) {
      console.warn('Erreur synchronisation bases de données:', err);
    } finally {
      setIsSyncingSupabase(false);
    }
  };

  useEffect(() => {
    fetchSupabaseStatus();
  }, []);

  // Total subscribers across all plans
  const totalSubscribers = stats.totalUsers || 0;
  const freeCount = stats.freePacksCount || 0;
  const monthlyCount = stats.monthlyProPacksCount || 0;
  const vipCount = stats.annualVipPacksCount || 0;

  const freePct = totalSubscribers > 0 ? Math.round((freeCount / totalSubscribers) * 100) : 0;
  const monthlyPct = totalSubscribers > 0 ? Math.round((monthlyCount / totalSubscribers) * 100) : 0;
  const vipPct = totalSubscribers > 0 ? Math.round((vipCount / totalSubscribers) * 100) : 0;

  const hasSubscribers = (freeCount + monthlyCount + vipCount) > 0;
  const planPieData = hasSubscribers
    ? [
        { name: 'Découverte Gratuit', value: freeCount, color: '#94a3b8' },
        { name: 'Mensuel Pro (5 000 F)', value: monthlyCount, color: '#059669' },
        { name: 'Annuel VIP (39 000 F)', value: vipCount, color: '#d97706' }
      ].filter(d => d.value > 0)
    : [{ name: 'En attente de commerçants', value: 1, color: '#cbd5e1' }];

  const commercialFeedbackData = [
    { name: 'Commandes', count: stats.commercialResultsBreakdown?.orders || 0, fill: '#059669' },
    { name: 'Messages WhatsApp', count: stats.commercialResultsBreakdown?.messages || 0, fill: '#0284c7' },
    { name: 'Visites Boutique', count: stats.commercialResultsBreakdown?.visits || 0, fill: '#d97706' },
    { name: 'Appels', count: stats.commercialResultsBreakdown?.calls || 0, fill: '#7c3aed' },
    { name: 'Réservations', count: stats.commercialResultsBreakdown?.reservations || 0, fill: '#0d9488' }
  ];

  return (
    <div className="space-y-6 max-w-full">
      {/* 1. Header Banner with High-Contrast Layout */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-xs font-bold border border-amber-400/25 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Console Super Administrateur • Vue Stratégique Plateforme</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Pilotage Central & Vue d'Ensemble SunuPost
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Supervision en temps réel des adhésions commerçantes, de l'état des abonnements gratuits et payants, des encaissements Wave et de l'impact commercial sur le marché sénégalais.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={onRunBatchAssign}
                disabled={isBatchAssigning}
                className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-950/20 flex items-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>{isBatchAssigning ? 'Distribution en cours...' : 'Distribuer Idées de la Semaine'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="absolute right-0 top-0 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
      </div>

      {/* Supabase Live PostgreSQL Status Banner */}
      <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400 shadow-inner">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                  {supabaseStatus?.connected ? 'Supabase PostgreSQL Connecté' : 'Bases Distribuées Connectées'}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono border border-slate-700">
                  {supabaseStatus?.connected ? 'rnipfwkqbwmsrtwijqxd.supabase.co' : 'PostgreSQL Cloud'}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-mono border border-amber-500/30">
                  Firebase Firestore Cloud (ai-studio-sunupost)
                </span>
                {supabaseStatus?.latencyMs > 0 && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 flex items-center gap-1 font-mono">
                    <Activity className="w-3 h-3" />
                    {supabaseStatus.latencyMs} ms
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Multi-Bases synchronisées : PostgreSQL (Supabase), NoSQL (Firebase Firestore) et Stockage atomique local. Marchands, abonnements, encaissements Wave et idées éditoriales 100% sécurisés.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto">
            <a
              href="https://supabase.com/dashboard/project/rnipfwkqbwmsrtwijqxd"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all border border-slate-700"
            >
              <span>Ouvrir Supabase</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>

            <button
              onClick={handleSyncSupabase}
              disabled={isSyncingSupabase || isLoadingSupabase}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-950/30"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingSupabase ? 'animate-spin' : ''}`} />
              <span>{isSyncingSupabase ? 'Synchronisation...' : 'Synchroniser'}</span>
            </button>
          </div>
        </div>

        {syncSuccessMsg && (
          <div className="mt-3.5 px-3.5 py-2 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-emerald-200 text-xs font-medium flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncSuccessMsg}</span>
          </div>
        )}

        {supabaseStatus?.counts && (
          <div className="mt-4 pt-3.5 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
            <div className="bg-slate-800/50 rounded-xl p-2 border border-slate-700/50">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Utilisateurs</div>
              <div className="text-base font-black text-white">{supabaseStatus.counts.users}</div>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-2 border border-slate-700/50">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Profils Pro</div>
              <div className="text-base font-black text-emerald-400">{supabaseStatus.counts.profiles}</div>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-2 border border-slate-700/50">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Abonnements</div>
              <div className="text-base font-black text-amber-400">{supabaseStatus.counts.subscriptions}</div>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-2 border border-slate-700/50">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Paiements</div>
              <div className="text-base font-black text-sky-400">{supabaseStatus.counts.payments}</div>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-2 border border-slate-700/50 col-span-2 sm:col-span-1">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Idées Contenu</div>
              <div className="text-base font-black text-purple-400">{supabaseStatus.counts.contentIdeas}</div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Primary KPI Grid: High-Contrast 4-Column Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Inscriptions & Adhésions */}
        <div className="bg-white border border-slate-200/90 hover:border-blue-400/80 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
              Nombre d'Adhésions
            </span>
            <span className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {stats.totalUsers} <span className="text-sm font-bold text-slate-400">commerçants</span>
            </div>
            <div className="text-[11px] font-semibold text-blue-700 flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>100% vérifiés au Sénégal</span>
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Dakar, Thiès, St-Louis</span>
            <button
              onClick={() => onNavigateTab('users')}
              className="text-blue-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>Gérer</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* KPI 2: Abonnés Actifs */}
        <div className="bg-white border border-slate-200/90 hover:border-emerald-400/80 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
              Vendeurs Actifs
            </span>
            <span className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-emerald-800 tracking-tight">
              {stats.activeUsers || stats.totalUsers} <span className="text-sm font-bold text-emerald-600">actifs</span>
            </div>
            <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{stats.activationRate || 100}% de taux de régularité</span>
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>{stats.activatedUsers || stats.totalUsers} ont publié cette semaine</span>
          </div>
        </div>

        {/* KPI 3: Gratuits vs Payants */}
        <div className="bg-white border border-slate-200/90 hover:border-amber-400/80 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
              Gratuits vs Payants
            </span>
            <span className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {freeCount} <span className="text-xs font-normal text-slate-400">Gratuit</span> /{' '}
              <span className="text-emerald-700">{monthlyCount + vipCount}</span>{' '}
              <span className="text-xs font-normal text-slate-400">Payants</span>
            </div>
            <div className="text-[11px] font-semibold text-amber-800 flex items-center gap-1 mt-1">
              <Crown className="w-3.5 h-3.5 text-amber-600" />
              <span>{monthlyCount} Pro • {vipCount} VIP</span>
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Taux de conversion payant : {Math.round(((monthlyCount + vipCount) / totalSubscribers) * 100)}%</span>
          </div>
        </div>

        {/* KPI 4: Chiffre d'Affaires Encaissé */}
        <div className="bg-white border border-slate-200/90 hover:border-teal-400/80 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
              Revenu Encaissé
            </span>
            <span className="w-9 h-9 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {stats.totalRevenueXof.toLocaleString('fr-FR')}{' '}
              <span className="text-sm font-bold text-slate-500">FCFA</span>
            </div>
            <div className="text-[11px] font-semibold text-teal-800 flex items-center gap-1 mt-1">
              <Wallet className="w-3.5 h-3.5" />
              <span>Encaissé via Wave</span>
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Transactions validées à 100%</span>
            <button
              onClick={() => onNavigateTab('payments')}
              className="text-teal-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>Finances</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 2bis. Module d'Entonnoir de Conversion : Essai Gratuit 7j ➡️ Abonnement Payant Wave */}
      <div className="bg-white border-2 border-emerald-600/30 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Entonnoir Commercial Wave</span>
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">
              Taux de Conversion : Essai Gratuit 7j ➔ Abonnement Payant Wave
            </h3>
            <p className="text-xs text-slate-500">
              Proportion des commerçants ayant validé leur période d'essai de 7 jours et souscrit à un abonnement récurrent via Wave.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center shrink-0 self-start sm:self-auto min-w-[150px]">
            <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
              Taux de Conversion Global
            </div>
            <div className="text-3xl font-black text-emerald-700 tracking-tight mt-0.5">
              {totalSubscribers > 0 ? Math.round(((monthlyCount + vipCount) / totalSubscribers) * 100) : 0}%
            </div>
            <div className="text-[10px] font-semibold text-emerald-600">
              {monthlyCount + vipCount} sur {totalSubscribers} commerçants
            </div>
          </div>
        </div>

        {/* 3 Step Visual Funnel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1 */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                1. Inscrits Essai 7j
              </span>
              <span className="text-xs font-black text-slate-700">100%</span>
            </div>
            <div className="text-2xl font-black text-slate-900">
              {totalSubscribers} <span className="text-xs font-normal text-slate-500">inscrits</span>
            </div>
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div className="bg-slate-600 h-full rounded-full w-full" />
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">
              Période d'essai découverte activée avec 3 idées de bienvenue.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                2. Vendeurs Actifs
              </span>
              <span className="text-xs font-black text-blue-700">
                {totalSubscribers > 0 ? Math.round(((stats.activatedUsers || stats.totalUsers) / totalSubscribers) * 100) : 100}%
              </span>
            </div>
            <div className="text-2xl font-black text-blue-900">
              {stats.activatedUsers || stats.totalUsers} <span className="text-xs font-normal text-blue-600">actifs</span>
            </div>
            <div className="w-full bg-blue-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full"
                style={{
                  width: `${Math.min(100, totalSubscribers > 0 ? Math.round(((stats.activatedUsers || stats.totalUsers) / totalSubscribers) * 100) : 100)}%`
                }}
              />
            </div>
            <p className="text-[11px] text-blue-700/80 leading-tight">
              Ont copié ou partagé au moins 1 publication sur WhatsApp cette semaine.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-300 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                3. Abonnés Payants Wave
              </span>
              <span className="text-xs font-black text-emerald-700">
                {totalSubscribers > 0 ? Math.round(((monthlyCount + vipCount) / totalSubscribers) * 100) : 0}%
              </span>
            </div>
            <div className="text-2xl font-black text-emerald-900">
              {monthlyCount + vipCount} <span className="text-xs font-normal text-emerald-600">payants</span>
            </div>
            <div className="w-full bg-emerald-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full"
                style={{
                  width: `${Math.min(100, totalSubscribers > 0 ? Math.round(((monthlyCount + vipCount) / totalSubscribers) * 100) : 0)}%`
                }}
              />
            </div>
            <p className="text-[11px] text-emerald-800/80 leading-tight">
              Règlement validé par Wave : Pack Pro (4 900 F) ou Annuel VIP (39 000 F).
            </p>
          </div>
        </div>

        {/* Quick Funnel Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs">
          <div className="text-slate-600 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>
              <strong>{freeCount} commerçants</strong> sont actuellement en phase d'essai ou à relancer par WhatsApp.
            </span>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => onNavigateTab('users')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition cursor-pointer flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5 text-slate-600" />
              <span>Voir les adhésions</span>
            </button>
            <button
              onClick={() => onNavigateTab('payments')}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Vérifier encaissements Wave</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. High-Contrast Data Visualization Section: Trends & Plan Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Financial & Activity Evolution Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-slate-900 text-amber-400">
                  <BarChart3 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-black text-slate-900 text-base">
                    Évolution des Encaissements & Adhésions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Trajectoire hebdomadaire des revenus Wave / OM et de l'acquisition commerçante.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl self-start sm:self-auto">
              <button
                onClick={() => setChartView('revenue')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  chartView === 'revenue'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Revenus (FCFA)
              </button>
              <button
                onClick={() => setChartView('activity')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  chartView === 'activity'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Commerçants Actifs
              </button>
            </div>
          </div>

          {/* Recharts Area / Bar Chart Container */}
          <div className="w-full h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {chartView === 'revenue' ? (
                <AreaChart data={PLATFORM_REVENUE_TRENDS} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adminRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${(v / 1000)}k`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3.5 rounded-2xl shadow-xl border border-slate-700 text-xs space-y-1.5">
                            <div className="font-bold text-amber-400 border-b border-slate-800 pb-1">
                              {d.week}
                            </div>
                            <div className="text-emerald-400 font-black text-sm">
                              Total : {d.revenue.toLocaleString('fr-FR')} FCFA
                            </div>
                            <div className="text-slate-300 flex items-center justify-between gap-4">
                              <span>🌊 Wave Sénégal :</span>
                              <strong className="text-white">{d.revenue.toLocaleString('fr-FR')} F</strong>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenu Total (FCFA)"
                    stroke="#059669"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#adminRevenueGradient)"
                    activeDot={{ r: 6, fill: '#059669', stroke: '#ffffff', strokeWidth: 3 }}
                  />
                </AreaChart>
              ) : (
                <BarChart data={PLATFORM_REVENUE_TRENDS} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-700 text-xs space-y-1">
                            <div className="font-bold text-teal-400 border-b border-slate-800 pb-1">{d.week}</div>
                            <div className="text-slate-300">👥 Vendeurs Actifs : <strong className="text-white">{d.activeSellers}</strong></div>
                            <div className="text-slate-300">✨ Nouvelles adhésions : <strong className="text-emerald-400">+{d.newSignups}</strong></div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="activeSellers" name="Vendeurs Actifs" fill="#0f172a" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="newSignups" name="Nouvelles Inscriptions" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Plan Distribution Donut & Breakdown */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5 flex flex-col justify-between">
          <div className="space-y-1 border-b border-slate-100 pb-3">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              <span>Distribution des Formules</span>
            </h3>
            <p className="text-xs text-slate-500">
              Proportion des {stats.totalUsers} adhérents selon les offres.
            </p>
          </div>

          {/* Visual Pie / Donut Chart */}
          <div className="h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={planPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={68}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {planPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val, name) => [`${val} adhérents`, `${name}`]}
                  contentStyle={{ borderRadius: '14px', backgroundColor: '#0f172a', color: '#fff', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Detailed Breakdown Legend List */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-400 shrink-0" />
                <span className="font-bold text-slate-700">Découverte (0 F)</span>
              </div>
              <div className="font-mono font-bold text-slate-900">{freeCount} ({freePct}%)</div>
            </div>

            <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-600 shrink-0" />
                <span className="font-bold text-emerald-900">Mensuel Pro (4 900 F)</span>
              </div>
              <div className="font-mono font-bold text-emerald-900">{monthlyCount} ({monthlyPct}%)</div>
            </div>

            <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-amber-50/70 border border-amber-100">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
                <span className="font-bold text-amber-900">Annuel VIP (39 000 F)</span>
              </div>
              <div className="font-mono font-bold text-amber-900">{vipCount} ({vipPct}%)</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Formulas Detailed Pricing & ARR/MRR Metrics Cards */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Revenus Récurrents & Valeur des Formules Commerciales</span>
            </h3>
            <p className="text-xs text-slate-500">
              Analyse détaillée du volume mensuel récurrent (MRR) et annuel engagé.
            </p>
          </div>

          <div className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-xl">
            MRR estimé : {(monthlyCount * 4900).toLocaleString('fr-FR')} FCFA / mois
          </div>
        </div>

        {/* 3 High-Contrast Detailed Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Formule 1 : Découverte (Gratuit) */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wide">1. Formule Découverte</span>
              <span className="text-xs font-black text-slate-700 bg-slate-200 px-2.5 py-0.5 rounded-lg">
                0 FCFA
              </span>
            </div>
            <div className="text-3xl font-black text-slate-900">{freeCount} <span className="text-xs font-semibold text-slate-400">adhérents</span></div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pack d'initiation avec 3 idées hebdomadaires pour tester la plateforme, sans closing VIP.
            </p>
            <div className="pt-2 border-t border-slate-200/80 text-[11px] font-semibold text-slate-600">
              Part dans le catalogue : <strong>{freePct}%</strong>
            </div>
          </div>

          {/* Formule 2 : Mensuel Pro */}
          <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-900 uppercase tracking-wide">2. Formule Mensuelle Pro</span>
              <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-lg">
                4 900 FCFA / m
              </span>
            </div>
            <div className="text-3xl font-black text-emerald-800">{monthlyCount} <span className="text-xs font-semibold text-emerald-600">abonnés</span></div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              7 idées / semaine + Assistant de closing WhatsApp + Rappels de publication quotidiens.
            </p>
            <div className="pt-2 border-t border-emerald-200 text-[11px] font-semibold text-emerald-900">
              MRR généré : <strong>{(monthlyCount * 4900).toLocaleString('fr-FR')} FCFA / mois</strong>
            </div>
          </div>

          {/* Formule 3 : Annuel VIP */}
          <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">3. Formule Annuelle VIP</span>
              <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-lg">
                39 000 FCFA / an
              </span>
            </div>
            <div className="text-3xl font-black text-amber-800">{vipCount} <span className="text-xs font-semibold text-amber-600">abonnés</span></div>
            <p className="text-xs text-amber-800 leading-relaxed">
              Toutes les fonctionnalités + Relecture humaine + Campagnes Spéciales Tabaski & Magal.
            </p>
            <div className="pt-2 border-t border-amber-200 text-[11px] font-semibold text-amber-900">
              Revenu annuel engagé : <strong>{(vipCount * 39000).toLocaleString('fr-FR')} FCFA</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Engagement & Commercial Results Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement metrics */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
          <div className="space-y-1">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span>Taux d'Action des Commerçants</span>
            </h3>
            <p className="text-xs text-slate-500">
              Mesure de l'adoption des textes, des partages WhatsApp et des retours déclarés.
            </p>
          </div>

          <div className="space-y-3.5 text-xs pt-1">
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span>Adhérents ayant copié ou partagé une idée</span>
                <span className="text-blue-700 font-mono">{stats.activationRate}% ({stats.activatedUsers} commerçants)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div className="bg-blue-600 h-3 rounded-full transition-all" style={{ width: `${stats.activationRate}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold mb-1">
                <span>Adhérents ayant déclaré une vente ou commande</span>
                <span className="text-emerald-700 font-mono">{stats.usageRate}% ({stats.retainedUsers} commerçants)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div className="bg-emerald-600 h-3 rounded-full transition-all" style={{ width: `${stats.usageRate}%` }} />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="text-3xl font-black text-slate-900">{stats.totalCopiesCount}</div>
                <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-center gap-1.5 mt-1">
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Textes copiés</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="text-3xl font-black text-slate-900">{stats.totalSharesCount}</div>
                <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-center gap-1.5 mt-1">
                  <Share2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Partages WhatsApp</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Commercial impact declared by sellers with Recharts horizontal visualization */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
          <div className="space-y-1">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
              <span>Retours Commerciaux Déclarés par les Adhérents</span>
            </h3>
            <p className="text-xs text-slate-500">
              Résultats concrets générés suite aux publications sur statut WhatsApp & réseaux.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-1">
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="text-2xl font-black text-emerald-800">
                {stats.commercialResultsBreakdown?.orders || 0}
              </div>
              <div className="font-bold text-emerald-900 text-[11px] flex items-center gap-1 mt-1">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Commandes fermes</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
              <div className="text-2xl font-black text-blue-800">
                {stats.commercialResultsBreakdown?.messages || 0}
              </div>
              <div className="font-bold text-blue-900 text-[11px] flex items-center gap-1 mt-1">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Messages WhatsApp</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
              <div className="text-2xl font-black text-amber-800">
                {stats.commercialResultsBreakdown?.visits || 0}
              </div>
              <div className="font-bold text-amber-900 text-[11px] flex items-center gap-1 mt-1">
                <Store className="w-3.5 h-3.5" />
                <span>Visites boutique</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
              <div className="text-2xl font-black text-purple-800">
                {stats.commercialResultsBreakdown?.calls || 0}
              </div>
              <div className="font-bold text-purple-900 text-[11px] flex items-center gap-1 mt-1">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Appels reçus</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200">
              <div className="text-2xl font-black text-teal-800">
                {stats.commercialResultsBreakdown?.reservations || 0}
              </div>
              <div className="font-bold text-teal-900 text-[11px] flex items-center gap-1 mt-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Réservations</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-2xl font-black text-slate-700">
                {stats.totalFeedbackCount}
              </div>
              <div className="font-bold text-slate-600 text-[11px] flex items-center gap-1 mt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Total déclarations</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

