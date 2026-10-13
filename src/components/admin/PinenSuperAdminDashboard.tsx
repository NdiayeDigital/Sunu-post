import React, { useState, useMemo } from 'react';
import {
  Home,
  BarChart3,
  Tag,
  Users,
  Send,
  FileText,
  Settings,
  HelpCircle,
  Search,
  Mail,
  User as UserIcon,
  ChevronDown,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  RefreshCw,
  Download,
  DollarSign,
  Activity,
  Layers,
  Sparkles,
  ArrowLeft,
  Bell,
  Menu,
  X,
  CreditCard,
  ShoppingBag,
  Store,
  PhoneCall,
  Crown,
  Award,
  LogOut,
  Copy,
  Check,
  MessageSquare,
  ExternalLink
} from 'lucide-react';
import { User, AnalyticsSummary, Payment } from '../../types';
import { LogoSP } from '../LogoSP';
import { AdminInvoicesReceiptsView } from './AdminInvoicesReceiptsView';
import { AdminBroadcastView } from './AdminBroadcastView';
import { AdminAffiliatesView } from './AdminAffiliatesView';
import { AdminPricingPlansView } from './AdminPricingPlansView';

interface PinenSuperAdminDashboardProps {
  stats?: AnalyticsSummary | null;
  users?: any[];
  payments?: Payment[];
  categories?: any[];
  currentUser?: User;
  onNavigateTab?: (tab: string) => void;
  onLogout?: () => void;
  onRefreshAll?: () => Promise<void>;
  onApprovePayment?: (paymentId: string) => Promise<void>;
  onRejectPayment?: (paymentId: string) => Promise<void>;
  onAssignPlan?: (userId: string, plan: 'FREE' | 'PRO_MONTHLY' | 'VIP_ANNUAL') => Promise<void>;
  onToggleUserStatus?: (userId: string, currentStatus: string) => Promise<void>;
  onRunBatchAssign?: () => void;
  isBatchAssigning?: boolean;
  initialMenu?: string;
}

export const PinenSuperAdminDashboard: React.FC<PinenSuperAdminDashboardProps> = ({
  stats,
  users = [],
  payments = [],
  categories = [],
  currentUser,
  onNavigateTab,
  onLogout,
  onRefreshAll,
  onApprovePayment,
  onRejectPayment,
  onAssignPlan,
  onToggleUserStatus,
  onRunBatchAssign,
  isBatchAssigning,
  initialMenu = 'Tableau de bord'
}) => {
  // Navigation State inside the Super Admin Dashboard
  const [activeMenu, setActiveMenu] = useState<string>(initialMenu);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  // Filters State
  const [habbitsPeriod, setHabbitsPeriod] = useState<string>('Cette année');
  const [habbitsDropdownOpen, setHabbitsDropdownOpen] = useState<boolean>(false);

  const [productPeriod, setProductPeriod] = useState<string>("Aujourd'hui");
  const [productDropdownOpen, setProductDropdownOpen] = useState<boolean>(false);

  const [growthPeriod, setGrowthPeriod] = useState<string>("Ce mois");
  const [growthDropdownOpen, setGrowthDropdownOpen] = useState<boolean>(false);

  // Search & Notification Modals
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSearchModal, setShowSearchModal] = useState<boolean>(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);

  // User Management State
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [userSearch, setUserSearch] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [copiedUserId, setCopiedUserId] = useState<string | null>(null);

  const copyCredentials = (user: any) => {
    const phone = user.phone || user.whatsappNumber || '';
    const pass = user.initialPassword || '(Mot de passe défini)';
    const text = `Bonjour ${user.name},\nVoici vos identifiants pour vous connecter à SunuPost :\n📱 Téléphone : ${phone}\n🔐 Mot de passe : ${pass}\n🌐 Lien : https://sunupost.sn`;
    try {
      navigator.clipboard.writeText(text);
      setCopiedUserId(user.id);
      setTimeout(() => setCopiedUserId(null), 2500);
    } catch {}
  };

  // Formatted current date in French
  const currentDateFormatted = useMemo(() => {
    try {
      const d = new Date();
      const str = d.toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      return str.charAt(0).toUpperCase() + str.slice(1);
    } catch {
      return 'Samedi 5 septembre 2026';
    }
  }, []);

  // Compute live SunuPost Platform KPI Data in FCFA
  const kpiData = useMemo(() => {
    // Chiffre d'affaires réel
    const approvedPaymentsSum = payments
      .filter((p: any) => p.status === 'PAID' || p.status === 'VALIDATED' || p.status === 'APPROVED')
      .reduce((sum: number, p: any) => sum + (p.amountXof || p.amount || 0), 0);
    const totalRev = stats?.totalRevenueXof ?? (stats as any)?.totalRevenue ?? approvedPaymentsSum;

    // Abonnements actifs réels
    const activePaidUsers = users.filter((u: any) => {
      const plan = u.planTier || u.subscription?.plan?.name || u.planId || '';
      return plan.includes('PRO') || plan.includes('VIP') || plan.includes('ANNUAL') || plan.includes('MONTHLY');
    }).length;
    const activeSubs = stats?.paidUsers ?? (stats as any)?.activeSubscriptions ?? activePaidUsers;

    // Commerçants inscrits réels
    const totalMerchants = stats?.totalUsers ?? users.length;

    // Publications générées réelles
    const totalPosts = (stats as any)?.totalIdeasCount ?? (stats as any)?.totalGenerations ?? 0;

    return {
      card1: {
        title: 'Chiffre d’Affaires Total',
        value: `${totalRev.toLocaleString('fr-FR')} FCFA`,
        badge: `${payments.length} flux`,
        badgePositive: true,
        comparison: 'Paiements Wave Mobile Money'
      },
      card2: {
        title: 'Abonnements Actifs',
        value: `${activeSubs}`,
        badge: totalMerchants > 0 ? `${Math.round((activeSubs / Math.max(totalMerchants, 1)) * 100)}%` : '0%',
        badgePositive: true,
        comparison: 'Commerçants Pro & VIP actifs'
      },
      card3: {
        title: 'Commerçants Inscrits',
        value: `${totalMerchants}`,
        badge: 'En direct',
        badgePositive: true,
        comparison: 'Boutiques enregistrées'
      },
      card4: {
        title: 'Publications Réalisées',
        value: `${totalPosts}`,
        badge: 'IA & Catalogue',
        badgePositive: true,
        comparison: 'Visuels & scripts de vente'
      }
    };
  }, [stats, users, payments]);

  // Bar Chart Data réels par mois à partir des paiements et utilisateurs
  const barChartData = useMemo(() => {
    const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'];
    return monthNames.map((m, idx) => {
      const sales = payments.filter((p: any) => {
        if (!p.createdAt) return false;
        const d = new Date(p.createdAt);
        return d.getMonth() === idx;
      }).length;
      const seen = users.filter((u: any) => {
        if (!u.createdAt) return false;
        const d = new Date(u.createdAt);
        return d.getMonth() === idx;
      }).length;
      return { month: m, seen, sales };
    });
  }, [payments, users]);

  // Performance par Secteur d'activité (basée sur les catégories réelles)
  const productBreakdown = useMemo(() => {
    if (categories && categories.length > 0) {
      return categories.slice(0, 5).map((cat: any) => ({
        name: cat.name || cat.title || 'Secteur',
        count: `${cat.ideaCount || (cat.ideas ? cat.ideas.length : 0)} idées`,
        change: cat.active !== false ? 'Actif' : 'Inactif',
        isPositive: cat.active !== false
      }));
    }
    return [];
  }, [categories]);

  // Répartition Géographique réelle des commerçants inscrits
  const locationGrowth = useMemo(() => {
    if (!users || users.length === 0) {
      return [
        { country: 'Dakar & Environs', flag: '🇸🇳', percent: 0, width: '0%' },
        { country: 'Régions du Sénégal (Thiès, Touba...)', flag: '🇸🇳', percent: 0, width: '0%' },
        { country: 'Diaspora & Sous-région', flag: '🌍', percent: 0, width: '0%' }
      ];
    }
    const dakarCount = users.filter((u: any) => {
      const loc = ((u.locationId || '') + ' ' + (u.neighborhood || '') + ' ' + (u.businessName || '')).toLowerCase();
      return loc.includes('dakar') || loc.includes('plateau') || loc.includes('almadies') || !loc || loc.trim() === '';
    }).length;
    const regionsCount = users.filter((u: any) => {
      const loc = ((u.locationId || '') + ' ' + (u.neighborhood || '')).toLowerCase();
      return loc.includes('thies') || loc.includes('thiès') || loc.includes('mbour') || loc.includes('touba') || loc.includes('saint-louis');
    }).length;
    const otherCount = Math.max(0, users.length - dakarCount - regionsCount);

    const dakarPct = Math.round((dakarCount / users.length) * 100);
    const regionsPct = Math.round((regionsCount / users.length) * 100);
    const otherPct = Math.round((otherCount / users.length) * 100);

    return [
      { country: 'Dakar & Environs', flag: '🇸🇳', percent: dakarPct, width: `${dakarPct}%` },
      { country: 'Régions du Sénégal (Thiès, Touba...)', flag: '🇸🇳', percent: regionsPct, width: `${regionsPct}%` },
      { country: 'Diaspora & Sous-région', flag: '🌍', percent: otherPct, width: `${otherPct}%` }
    ];
  }, [users]);

  // Notifications réelles déduites des flux de paiements et utilisateurs
  const notifications = useMemo(() => {
    const list: { id: string; title: string; time: string; type: string }[] = [];

    // Recent payments
    payments.slice(0, 4).forEach((p: any, idx: number) => {
      const statusLabel = (p.status === 'PAID' || p.status === 'VALIDATED' || p.status === 'APPROVED')
        ? 'validé'
        : 'en attente';
      const amountStr = typeof (p.amountXof || p.amount) === 'number'
        ? `${(p.amountXof || p.amount).toLocaleString('fr-FR')} FCFA`
        : `${p.amountXof || p.amount}`;
      list.push({
        id: `notif_pay_${p.id || idx}`,
        title: `Paiement ${p.provider || p.method || 'Wave'} de ${amountStr} (${statusLabel})`,
        time: p.createdAt ? new Date(p.createdAt).toLocaleDateString('fr-FR') : 'Récemment',
        type: statusLabel === 'validé' ? 'success' : 'info'
      });
    });

    // Recent user registrations if not many payments
    if (list.length < 4) {
      users.slice(0, 4 - list.length).forEach((u: any, idx: number) => {
        list.push({
          id: `notif_user_${u.id || idx}`,
          title: `Nouveau commerçant inscrit (${u.businessName || u.name})`,
          time: u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : 'Récemment',
          type: 'default'
        });
      });
    }

    return list;
  }, [payments, users]);

  // Pourcentage d'abonnés payants pour le Donut Chart
  const paidPercentage = useMemo(() => {
    if (!users || users.length === 0) return 0;
    const paidCount = users.filter((u: any) => {
      const plan = u.planTier || u.subscription?.plan?.name || u.planId || '';
      return plan.includes('PRO') || plan.includes('VIP') || plan.includes('ANNUAL') || plan.includes('MONTHLY');
    }).length;
    return Math.round((paidCount / users.length) * 100);
  }, [users]);

  // Filtered Users List - strictly using real users
  const filteredUsers = useMemo(() => {
    return users
      .filter((u: any) => roleFilter === 'ALL' || u.role === roleFilter || u.planTier === roleFilter)
      .filter((u: any) => (u.name || '').toLowerCase().includes(userSearch.toLowerCase()) || (u.email || '').toLowerCase().includes(userSearch.toLowerCase()) || (u.businessName || '').toLowerCase().includes(userSearch.toLowerCase()));
  }, [users, roleFilter, userSearch]);

  // Handle Refresh
  const handleRefresh = async () => {
    if (onRefreshAll) {
      setIsRefreshing(true);
      try {
        await onRefreshAll();
      } finally {
        setIsRefreshing(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F2F0] text-slate-800 font-sans antialiased p-3 sm:p-5 lg:p-7 select-none">
      {/* Top Header Bar: Clean SunuPost Super Admin Identification */}
      <div className="max-w-[1520px] mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#0B3D2E] text-white flex items-center justify-center font-black text-xs shadow-xs">
            SP
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm text-slate-900 tracking-tight">
                Console Super Administrateur
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-[#0B3D2E] border border-emerald-200 inline-flex items-center gap-1.5">
                <span className="inline-flex items-center gap-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                </span>
                <span>SunuPost • Sénégal</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Pilotage stratégique, gestion des forfaits marchands et validation des flux Wave.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            title="Actualiser les données"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#0B3D2E]' : ''}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-[1520px] mx-auto flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
        {/* =========================================================================
            1. FIXED LEFT SIDEBAR (Fond Blanc, Arrondi 26px, Navigation SunuPost)
        ========================================================================= */}
        <aside className="w-full lg:w-64 shrink-0 bg-white rounded-[26px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 flex flex-col justify-between self-stretch">
          <div>
            {/* Logo Section SunuPost */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <LogoSP size="lg" variant="color" />
                <div>
                  <h1 className="font-black text-xl text-slate-900 tracking-tight leading-tight">
                    SunuPost
                  </h1>
                  <span className="text-[10px] font-black text-[#0B3D2E] bg-emerald-100/70 px-1.5 py-0.5 rounded tracking-wider uppercase inline-flex items-center gap-1">
                    <span className="inline-flex items-center gap-0.5">
                      <span className="w-1 h-1 rounded-full bg-emerald-500" />
                      <span className="w-1 h-1 rounded-full bg-amber-500" />
                      <span className="w-1 h-1 rounded-full bg-rose-500" />
                    </span>
                    <span>Super Admin</span>
                  </span>
                </div>
              </div>

              {/* Mobile toggle button */}
              <button
                onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100"
              >
                {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* Nav Menu Content (Collapsible on mobile) */}
            <div className={`space-y-6 ${mobileSidebarOpen ? 'block' : 'hidden lg:block'}`}>
              {/* SECTION: MENU PRINCIPAL */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-3">
                  Menu Principal
                </p>
                <nav className="space-y-1">
                  {/* 1. Tableau de bord (Vue Principale) */}
                  <button
                    onClick={() => {
                      setActiveMenu('Tableau de bord');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Tableau de bord'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span>Tableau de bord</span>
                  </button>

                  {/* 2. Forfaits & Offres */}
                  <button
                    onClick={() => {
                      setActiveMenu('Forfaits');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Forfaits'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Tag className="w-4 h-4" />
                    <span>Forfaits & Offres</span>
                  </button>

                  {/* 3. Inscriptions & Identifiants */}
                  <button
                    onClick={() => {
                      setActiveMenu('Inscriptions');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Inscriptions'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Inscriptions & Identifiants</span>
                  </button>

                  {/* 4. Commerçants */}
                  <button
                    onClick={() => {
                      setActiveMenu('Commerçants');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Commerçants'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Commerçants</span>
                  </button>

                  {/* 5. Diffusion Groupée */}
                  <button
                    onClick={() => {
                      setActiveMenu('Diffusion');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Diffusion'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Send className="w-4 h-4 text-emerald-400" />
                    <span>Diffusion Groupée</span>
                  </button>

                  {/* 6. Codes Commerciaux & Affiliation */}
                  <button
                    onClick={() => {
                      setActiveMenu('Affiliation');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Affiliation'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>Codes Commerciaux</span>
                  </button>
                </nav>
              </div>

              {/* SECTION: FINANCES */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-3">
                  Finances
                </p>
                <nav className="space-y-1">
                  {/* Transactions */}
                  <button
                    onClick={() => {
                      setActiveMenu('Transactions');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Transactions'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                    <span>Transactions (Wave & OM)</span>
                  </button>

                  {/* Factures & Reçus */}
                  <button
                    onClick={() => {
                      setActiveMenu('Factures');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Factures'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Factures & Reçus</span>
                  </button>
                </nav>
              </div>

              {/* SECTION: OUTILS & IA */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-3">
                  Outils & Plateforme
                </p>
                <nav className="space-y-1">
                  {/* Studio IA */}
                  <button
                    onClick={() => {
                      setActiveMenu('Studio IA');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Studio IA'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Studio IA Gemini</span>
                  </button>

                  {/* Paramètres */}
                  <button
                    onClick={() => {
                      setActiveMenu('Paramètres');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Paramètres'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Paramètres Système</span>
                  </button>

                  {/* Assistance */}
                  <button
                    onClick={() => {
                      setActiveMenu('Assistance');
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                      activeMenu === 'Assistance'
                        ? 'bg-[#0B3D2E] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Assistance & Support</span>
                  </button>

                  {/* Déconnexion */}
                  {onLogout && (
                    <button
                      type="button"
                      id="admin-sidebar-logout-btn"
                      onClick={() => {
                        setMobileSidebarOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition cursor-pointer text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Déconnexion</span>
                    </button>
                  )}
                </nav>
              </div>
            </div>
          </div>

          {/* Encart "Forfaits SunuPost" en bas de sidebar (Fond noir, bouton vert foncé) */}
          <div className="mt-8 pt-4">
            <div className="bg-[#0A120E] text-white rounded-[22px] p-5 relative overflow-hidden shadow-md">
              {/* Badge Icon */}
              <div className="w-7 h-7 rounded-lg bg-[#0B3D2E] border border-emerald-500/30 flex items-center justify-center text-white font-serif italic text-xs mb-3">
                <Crown className="w-4 h-4 text-[#2ECC71]" />
              </div>

              <h4 className="font-bold text-base text-white mb-1">
                Forfaits SunuPost
              </h4>
              <p className="text-[11px] text-slate-400 mb-4 leading-relaxed font-normal">
                Packs Pro (4 900 FCFA) et VIP (39 000 FCFA) avec encaissements Wave.
              </p>

              <button
                onClick={() => setActiveMenu('Forfaits')}
                className="w-full py-2.5 px-3 rounded-xl bg-[#0B3D2E] hover:bg-[#0e4d3b] text-[#2ECC71] hover:text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer border border-emerald-600/30 active:scale-98"
              >
                <span>Gérer les forfaits</span>
              </button>
            </div>
          </div>
        </aside>

        {/* =========================================================================
            2. MAIN CONTENT AREA (Header + KPI Cards + Visuals)
        ========================================================================= */}
        <main className="flex-1 w-full space-y-6">
          {/* Header supérieur : Titre français, Date française, Recherche, Notifications, Profil */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Title & Subtitle / Date */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {activeMenu === 'Tableau de bord' && 'Tableau de bord Super Admin'}
                {activeMenu === 'Forfaits' && 'Forfaits & Tarification SunuPost'}
                {activeMenu === 'Inscriptions' && 'Inscriptions & Identifiants d’Accès Marchands'}
                {activeMenu === 'Commerçants' && 'Répertoire Général des Commerces & Boutiques'}
                {activeMenu === 'Transactions' && 'Flux Financiers & Paiements Wave / OM'}
                {activeMenu === 'Factures' && 'Facturation Automatisée & Reçus Marchands'}
                {activeMenu === 'Studio IA' && 'Studio IA Gemini • Générateur de Contenus'}
                {activeMenu === 'Paramètres' && 'Paramètres Système & Sécurité'}
                {activeMenu === 'Assistance' && 'Centre d’Assistance & Support Client'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                {currentDateFormatted}
              </p>
            </div>

            {/* Right Controls: Recherche, Notifications, Capsule Profil */}
            <div className="flex items-center gap-3">
              {/* Search button */}
              <button
                onClick={() => setShowSearchModal(true)}
                className="w-10 h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition shadow-xs cursor-pointer"
                title="Rechercher sur la plateforme"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Mail / Notifications button */}
              <button
                onClick={() => setShowNotificationsModal(true)}
                className="w-10 h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition shadow-xs relative cursor-pointer"
                title="Notifications système"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#2ECC71] border-2 border-white" />
              </button>

              {/* User Profile Capsule */}
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2.5 bg-white pl-1 pr-3.5 py-1 rounded-full border border-slate-200/80 shadow-xs hover:bg-slate-50 transition cursor-pointer text-left"
              >
                <div className="w-8 h-8 rounded-full bg-[#0B3D2E] text-white flex items-center justify-center font-bold text-xs">
                  MA
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 leading-tight">
                    {currentUser?.name || 'Mouhamadou Al Amin'}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium leading-tight">
                    Super Administrateur
                  </p>
                </div>
              </button>

              {/* Bouton Déconnexion Direct Topbar */}
              {onLogout && (
                <button
                  type="button"
                  id="admin-topbar-logout-btn"
                  onClick={onLogout}
                  className="px-3.5 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                  title="Se déconnecter de la console Super Admin"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Déconnexion</span>
                </button>
              )}
            </div>
          </div>

          {/* =========================================================================
              VUE 1 : TABLEAU DE BORD (Design élégant adapté à SunuPost)
          ========================================================================= */}
          {activeMenu === 'Tableau de bord' && (
            <div className="space-y-6">
              {/* Grille Principale */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
                {/* Colonnes Gauche & Centre (Span 8) : 4 Cartes KPI + Graphique Barres */}
                <div className="lg:col-span-8 space-y-5 lg:space-y-6">
                  {/* 4 KPI Cards (Grille 2x2) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    {/* CARTE 1: Vert Foncé Principal (#0B3D2E) avec badge vert vif */}
                    <div className="bg-[#0B3D2E] text-white rounded-[22px] p-5 sm:p-6 relative overflow-hidden shadow-xs">
                      <div className="flex items-center justify-between mb-4">
                        {/* Conteneur d'icône blanc arrondi */}
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#0B3D2E] shadow-xs">
                          <DollarSign className="w-5 h-5" />
                        </div>
                        {/* Badge vert menthe */}
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#2ECC71] text-slate-950">
                          {kpiData.card1.badge}
                        </span>
                      </div>

                      <p className="text-xs text-white/70 font-medium mb-1">
                        {kpiData.card1.title}
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2">
                        {kpiData.card1.value}
                      </h3>
                      <p className="text-[11px] text-white/60 font-medium">
                        {kpiData.card1.comparison}
                      </p>
                    </div>

                    {/* CARTE 2: Carte Blanche - Abonnements Actifs */}
                    <div className="bg-white rounded-[22px] p-5 sm:p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                          <Crown className="w-5 h-5 text-amber-500" />
                        </div>
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#2ECC71] text-slate-950">
                          {kpiData.card2.badge}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-medium mb-1">
                        {kpiData.card2.title}
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                        {kpiData.card2.value}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-medium">
                        {kpiData.card2.comparison}
                      </p>
                    </div>

                    {/* CARTE 3: Carte Blanche - Commerçants Inscrits */}
                    <div className="bg-white rounded-[22px] p-5 sm:p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                          <Users className="w-5 h-5 text-emerald-600" />
                        </div>
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#2ECC71] text-slate-950">
                          {kpiData.card3.badge}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-medium mb-1">
                        {kpiData.card3.title}
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                        {kpiData.card3.value}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-medium">
                        {kpiData.card3.comparison}
                      </p>
                    </div>

                    {/* CARTE 4: Carte Blanche - Publications Générées */}
                    <div className="bg-white rounded-[22px] p-5 sm:p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                          <Sparkles className="w-5 h-5 text-indigo-600" />
                        </div>
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#2ECC71] text-slate-950">
                          {kpiData.card4.badge}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-medium mb-1">
                        {kpiData.card4.title}
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                        {kpiData.card4.value}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-medium">
                        {kpiData.card4.comparison}
                      </p>
                    </div>
                  </div>

                  {/* Activité & Habitudes des Marchands : Graphique en barres verticales bicolores */}
                  <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight">
                          Activité & Habitudes des Marchands
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          Publications créées vs commandes & ventes conclues par les commerçants
                        </p>
                      </div>

                      {/* Dropdown Filtre */}
                      <div className="relative">
                        <button
                          onClick={() => setHabbitsDropdownOpen(!habbitsDropdownOpen)}
                          className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                        >
                          <span>{habbitsPeriod}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                        </button>
                        {habbitsDropdownOpen && (
                          <div className="absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-20 text-xs font-medium">
                            {['Cette semaine', 'Ce mois', 'Cette année'].map(p => (
                              <button
                                key={p}
                                onClick={() => {
                                  setHabbitsPeriod(p);
                                  setHabbitsDropdownOpen(false);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-700 font-medium"
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Légende du graphique */}
                    <div className="flex items-center gap-5 text-xs font-medium text-slate-600 mb-6">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#2ECC71]" />
                        <span>Publications créées</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0B3D2E]" />
                        <span>Commandes & Ventes conclues</span>
                      </div>
                    </div>

                    {/* Styled Vertical Double Bar Chart */}
                    <div className="h-64 sm:h-72 w-full flex items-end justify-between pt-6 pb-2 px-2 sm:px-6 relative">
                      {/* Lignes de grille horizontales */}
                      <div className="absolute inset-x-0 top-0 h-full flex flex-col justify-between pointer-events-none text-[10px] text-slate-300 font-medium">
                        <div className="border-b border-slate-100 w-full pb-1 flex justify-between">
                          <span>50</span>
                        </div>
                        <div className="border-b border-slate-100 w-full pb-1 flex justify-between">
                          <span>35</span>
                        </div>
                        <div className="border-b border-slate-100 w-full pb-1 flex justify-between">
                          <span>20</span>
                        </div>
                        <div className="border-b border-slate-100 w-full pb-1 flex justify-between">
                          <span>10</span>
                        </div>
                        <div className="border-b border-slate-200 w-full pb-1 flex justify-between text-slate-400">
                          <span>0</span>
                        </div>
                      </div>

                      {/* Barres verticales arrondies */}
                      {barChartData.map((item, idx) => {
                        const seenHeight = `${(item.seen / 50) * 100}%`;
                        const salesHeight = `${(item.sales / 50) * 100}%`;

                        return (
                          <div
                            key={idx}
                            className="flex flex-col items-center gap-3 z-10 w-12 sm:w-16"
                          >
                            <div className="h-44 sm:h-52 w-full flex items-end justify-center gap-1.5 sm:gap-2">
                              {/* Barre Vert Menthe (#2ECC71) */}
                              <div
                                style={{ height: seenHeight }}
                                className="w-3 sm:w-4 bg-[#2ECC71] rounded-full transition-all duration-500 hover:opacity-90 cursor-pointer"
                                title={`Publications créées : ${item.seen}`}
                              />
                              {/* Barre Vert Foncé (#0B3D2E) */}
                              <div
                                style={{ height: salesHeight }}
                                className="w-3 sm:w-4 bg-[#0B3D2E] rounded-full transition-all duration-500 hover:opacity-90 cursor-pointer"
                                title={`Ventes conclues : ${item.sales}`}
                              />
                            </div>
                            <span className="text-xs font-bold text-slate-500">
                              {item.month}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Colonne Droite (Span 4) : Performance par Secteur + Couverture Géographique */}
                <div className="lg:col-span-4 space-y-5 lg:space-y-6">
                  {/* PERFORMANCE PAR SECTEUR (Donut Chart bicolore avec fond vert d'eau dégradé) */}
                  <div className="bg-gradient-to-b from-[#CBE7D7] to-[#E1EFE7] rounded-[24px] p-6 border border-emerald-900/10 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col justify-between">
                    <div>
                      {/* En-tête */}
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-black text-slate-900 tracking-tight">
                            Performance par Secteur
                          </h3>
                          <p className="text-xs text-slate-600 font-medium">
                            Activité par type de commerce
                          </p>
                        </div>

                        {/* Dropdown Période */}
                        <div className="relative">
                          <button
                            onClick={() => setProductDropdownOpen(!productDropdownOpen)}
                            className="px-3 py-1 rounded-xl bg-white/70 hover:bg-white text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-emerald-900/10"
                          >
                            <span>{productPeriod}</span>
                            <ChevronDown className="w-3 h-3 text-slate-600" />
                          </button>
                          {productDropdownOpen && (
                            <div className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-20 text-xs font-medium">
                              {["Aujourd'hui", 'Cette semaine', 'Ce mois'].map(p => (
                                <button
                                  key={p}
                                  onClick={() => {
                                    setProductPeriod(p);
                                    setProductDropdownOpen(false);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-700 font-medium"
                                >
                                  {p}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Donut Chart SVG bicolore dynamique */}
                      <div className="py-6 flex items-center justify-center">
                        <div className="relative w-44 h-44 flex items-center justify-center">
                          <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-45">
                            {/* Arc Vert Foncé (Abonnements payants) */}
                            <circle
                              cx="50"
                              cy="50"
                              r="40"
                              fill="transparent"
                              stroke="#0B3D2E"
                              strokeWidth="48"
                              strokeDasharray={`${Math.max(1, Math.round((paidPercentage / 100) * 251.2))} 251.2`}
                              strokeDashoffset="0"
                            />
                            {/* Arc Vert Menthe (Abonnements gratuits / découverte) */}
                            <circle
                              cx="50"
                              cy="50"
                              r="40"
                              fill="transparent"
                              stroke="#2ECC71"
                              strokeWidth="48"
                              strokeDasharray={`${Math.max(1, 251.2 - Math.round((paidPercentage / 100) * 251.2))} 251.2`}
                              strokeDashoffset={`-${Math.round((paidPercentage / 100) * 251.2)}`}
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                            <span className="text-2xl font-black text-slate-900">{paidPercentage}%</span>
                            <span className="text-[10px] font-bold text-slate-500">Payant</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Liste détaillée par secteur */}
                    <div className="space-y-3 pt-2">
                      {productBreakdown.length === 0 ? (
                        <p className="text-xs text-slate-400 py-4 text-center">Aucun secteur configuré pour le moment.</p>
                      ) : (
                        productBreakdown.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs font-semibold text-slate-800"
                          >
                            <span className="font-bold text-slate-800">{item.name}</span>
                            <div className="flex items-center gap-2.5">
                              <span className="font-bold text-slate-900">{item.count}</span>
                              <span
                                className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                                  item.isPositive
                                    ? 'bg-[#2ECC71] text-slate-950'
                                    : 'bg-[#E74C3C] text-white'
                                }`}
                              >
                                {item.change}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* COUVERTURE GÉOGRAPHIQUE (Bulles concentriques & barres de progression) */}
                  <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                    {/* En-tête */}
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight">
                          Couverture Géographique
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          Commerçants par zone
                        </p>
                      </div>

                      {/* Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() => setGrowthDropdownOpen(!growthDropdownOpen)}
                          className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-slate-200"
                        >
                          <span>{growthPeriod}</span>
                          <ChevronDown className="w-3 h-3 text-slate-600" />
                        </button>
                        {growthDropdownOpen && (
                          <div className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-20 text-xs font-medium">
                            {["Aujourd'hui", 'Cette semaine', 'Ce mois'].map(p => (
                              <button
                                key={p}
                                onClick={() => {
                                  setGrowthPeriod(p);
                                  setGrowthDropdownOpen(false);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-slate-50 text-slate-700 font-medium"
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cluster de Cercles & Liste des Zones */}
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                      {/* Bulles superposées dynamiques */}
                      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                        {/* Bulle 1 */}
                        <div className="absolute left-0 top-3 w-20 h-20 rounded-full bg-[#0B3D2E] text-white flex items-center justify-center font-black text-base shadow-md z-10">
                          {locationGrowth[0]?.percent ?? 0}%
                        </div>

                        {/* Bulle 2 */}
                        <div className="absolute right-1 bottom-3 w-16 h-16 rounded-full bg-[#0B3D2E]/85 text-white flex items-center justify-center font-black text-sm shadow-md z-10">
                          {locationGrowth[1]?.percent ?? 0}%
                        </div>

                        {/* Bulle 3 */}
                        <div className="absolute left-7 bottom-0 w-14 h-14 rounded-full bg-[#2ECC71] text-slate-950 flex items-center justify-center font-black text-xs shadow-md z-20">
                          {locationGrowth[2]?.percent ?? 0}%
                        </div>
                      </div>

                      {/* Liste des Zones avec Drapeaux & Barres de Progression */}
                      <div className="flex-1 w-full space-y-3">
                        {locationGrowth.map((loc, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                              <span className="flex items-center gap-1.5 truncate">
                                <span>{loc.flag}</span>
                                <span className="truncate">{loc.country}</span>
                              </span>
                              <span className="font-bold text-slate-900">{loc.percent}%</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                style={{ width: loc.width }}
                                className={`h-full rounded-full ${
                                  idx === 0
                                    ? 'bg-[#0B3D2E]'
                                    : idx === 1
                                    ? 'bg-[#0B3D2E]/80'
                                    : 'bg-[#2ECC71]'
                                }`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              VUE : INSCRIPTIONS & IDENTIFIANTS D'ACCÈS MARCHANDS (Page dédiée)
          ========================================================================= */}
          {activeMenu === 'Inscriptions' && (
            <div className="bg-white rounded-[24px] p-6 border border-cyan-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-600 text-white flex items-center justify-center font-bold shadow-xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                      <span>Inscriptions & Identifiants d'Accès Marchands</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-[10px] font-bold">
                        {users.length} Inscrits
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Consultez la liste intégrale de tous les comptes créés, leurs identifiants (Téléphone & Mot de passe) et transmettez-les en 1 clic par WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                    placeholder="Rechercher par nom, téléphone, boutique..."
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cyan-600 w-64"
                  />
                  <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 cursor-pointer"
                  >
                    <option value="ALL">Tous les forfaits</option>
                    <option value="VIP_ANNUAL">Annuel VIP</option>
                    <option value="PRO_MONTHLY">Mensuel Pro</option>
                    <option value="FREE">Découverte Gratuit</option>
                  </select>
                </div>
              </div>

              {/* Grille des fiches d'inscription complètes avec identifiants */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredUsers.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-slate-400 font-medium">
                    Aucune inscription correspondant à votre recherche.
                  </div>
                ) : (
                  filteredUsers.map((u: any) => {
                    const phone = u.phone || u.whatsappNumber || '';
                    const pass = u.initialPassword || '(Défini à l\'inscription)';
                    const bName = u.businessName || u.profile?.businessName || u.name;
                    const isCopied = copiedUserId === u.id;
                    const planLabel = u.planTier === 'VIP_ANNUAL'
                      ? 'Annuel VIP (39 900 F)'
                      : u.planTier === 'PRO_MONTHLY'
                      ? 'Mensuel Pro (4 900 F)'
                      : 'Découverte (7j)';

                    const waUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Bonjour ${u.name},\n\nBienvenue sur SunuPost ! Voici vos identifiants d'accès pour votre boutique ${bName} :\n\n📱 Identifiant (Téléphone) : ${phone}\n🔐 Mot de passe : ${pass}\n🌐 Accès à la plateforme : https://sunupost.sn\n\nVotre abonnement a été pris en compte. Restons en contact pour booster vos ventes !`
                    )}`;

                    return (
                      <div
                        key={u.id}
                        className="p-4 rounded-2xl bg-cyan-50/40 border border-cyan-200/90 hover:border-cyan-400 transition-all space-y-3 flex flex-col justify-between shadow-2xs"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-black text-slate-900 text-sm truncate max-w-[190px]">
                                {bName}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {u.name} {u.email ? `• ${u.email}` : ''}
                              </p>
                            </div>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-white border border-cyan-200 text-cyan-900 shrink-0">
                              {planLabel}
                            </span>
                          </div>

                          <div className="mt-3 p-2.5 bg-white rounded-xl border border-cyan-100 space-y-1.5 font-mono text-xs shadow-2xs">
                            <div className="flex items-center justify-between text-slate-600">
                              <span className="text-[10px] text-slate-400 font-sans font-medium">Identifiant (Tél) :</span>
                              <span className="font-bold text-slate-900">{phone || 'Non renseigné'}</span>
                            </div>
                            <div className="flex items-center justify-between text-slate-600">
                              <span className="text-[10px] text-slate-400 font-sans font-medium">Mot de passe :</span>
                              <span className="font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                {pass}
                              </span>
                            </div>
                            {u.createdAt && (
                              <div className="flex items-center justify-between text-slate-400 text-[10px] pt-0.5 font-sans">
                                <span>Inscrit le :</span>
                                <span>{new Date(u.createdAt).toLocaleDateString('fr-FR')}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => copyCredentials(u)}
                            className="flex-1 py-2 px-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                            title="Copier les identifiants"
                          >
                            {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                            <span>{isCopied ? 'Copié !' : 'Copier'}</span>
                          </button>

                          {phone && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-2xs"
                              title="Envoyer identifiants sur WhatsApp"
                            >
                              <MessageSquare className="w-4 h-4" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* =========================================================================
              VUE 2 : COMMERÇANTS & GESTION DES ABONNEMENTS
          ========================================================================= */}
          {activeMenu === 'Commerçants' && (
            <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    Commerçants & Comptes Enregistrés
                  </h3>
                  <p className="text-xs text-slate-500">
                    Contrôle des abonnements (Découverte, Pro, VIP), statut des boutiques et coordonnées.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                    placeholder="Rechercher par nom, boutique..."
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3D2E] w-56"
                  />
                  <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 cursor-pointer"
                  >
                    <option value="ALL">Tous les forfaits</option>
                    <option value="VIP_ANNUAL">Annuel VIP</option>
                    <option value="PRO_MONTHLY">Mensuel Pro</option>
                    <option value="FREE">Découverte Gratuit</option>
                  </select>
                </div>
              </div>

              {/* Table des Commerçants */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
                      <th className="pb-3 px-2">Boutique / Commerçant</th>
                      <th className="pb-3 px-2">Identifiants d'Accès</th>
                      <th className="pb-3 px-2">Forfait Actif</th>
                      <th className="pb-3 px-2">Statut</th>
                      <th className="pb-3 px-2 text-right">Actions & Forfait</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-medium">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                          Aucun commerçant trouvé.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u: any) => {
                        const phone = u.phone || u.whatsappNumber || '';
                        const pass = u.initialPassword || '(Défini lors de l\'inscription)';
                        const bName = u.businessName || u.profile?.businessName || u.name;
                        const isCopied = copiedUserId === u.id;
                        const waUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                          `Bonjour ${u.name},\n\nBienvenue sur SunuPost ! Voici vos identifiants d'accès pour votre boutique ${bName} :\n\n📱 Identifiant (Téléphone) : ${phone}\n🔐 Mot de passe : ${pass}\n🌐 Accès à la plateforme : https://sunupost.sn\n\nN'hésitez pas si vous avez des questions !`
                        )}`;

                        return (
                          <tr key={u.id} className="hover:bg-slate-50/70 transition">
                            <td className="py-3.5 px-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-[#0B3D2E]/10 text-[#0B3D2E] font-bold flex items-center justify-center text-xs">
                                  {(u.name || 'C').charAt(0)}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900">{bName}</p>
                                  <p className="text-[11px] text-slate-400">{u.name} • {u.email || 'Email'}</p>
                                </div>
                              </div>
                            </td>

                            {/* Colonne Identifiants d'Accès */}
                            <td className="py-3.5 px-2">
                              <div className="space-y-1">
                                <div className="font-mono text-slate-900 font-bold text-[11px] flex items-center gap-1.5">
                                  <span>{phone || 'Sans tél'}</span>
                                </div>
                                <div className="font-mono text-emerald-800 font-black text-[11px] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 inline-block">
                                  MDP: {pass}
                                </div>
                                <div className="flex items-center gap-1 pt-0.5">
                                  <button
                                    type="button"
                                    onClick={() => copyCredentials(u)}
                                    className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] flex items-center gap-1 transition cursor-pointer"
                                    title="Copier les identifiants"
                                  >
                                    {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                    <span>{isCopied ? 'Copié' : 'Copier'}</span>
                                  </button>

                                  {phone && (
                                    <a
                                      href={waUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] flex items-center gap-1 transition shadow-2xs"
                                      title="Envoyer les identifiants sur WhatsApp"
                                    >
                                      <MessageSquare className="w-3 h-3" />
                                      <span>WhatsApp</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-2">
                              <span
                                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                                  u.planTier === 'VIP_ANNUAL'
                                    ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                    : u.planTier === 'PRO_MONTHLY'
                                    ? 'bg-emerald-100 text-[#0B3D2E] border border-emerald-200'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {u.planTier === 'VIP_ANNUAL'
                                  ? 'Annuel VIP (39 000 FCFA)'
                                  : u.planTier === 'PRO_MONTHLY'
                                  ? 'Mensuel Pro (4 900 FCFA)'
                                  : 'Découverte Gratuit'}
                              </span>
                            </td>
                            <td className="py-3.5 px-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.status === 'ACTIVE' || u.status === 'Actif'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {u.status === 'ACTIVE' || u.status === 'Actif' ? 'Actif' : 'Inactif'}
                              </span>
                            </td>
                            <td className="py-3.5 px-2 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => onAssignPlan && onAssignPlan(u.id, 'PRO_MONTHLY')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0B3D2E] font-bold text-[11px] transition cursor-pointer"
                                >
                                  Passer Pro
                                </button>
                                <button
                                  onClick={() => onAssignPlan && onAssignPlan(u.id, 'VIP_ANNUAL')}
                                  className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px] transition cursor-pointer"
                                >
                                  Passer VIP
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================================
              VUE 3 : TRANSACTIONS & ENCAISSEMENTS WAVE / ORANGE MONEY
          ========================================================================= */}
          {activeMenu === 'Transactions' && (
            <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    Historique des Paiements & Flux Financiers
                  </h3>
                  <p className="text-xs text-slate-500">
                    Validation des règlements Wave et souscriptions commerçants.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-emerald-50 text-[#0B3D2E] font-bold text-xs border border-emerald-200">
                    Monnaie : FCFA (XOF)
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
                      <th className="pb-3 px-2">Réf. Transaction</th>
                      <th className="pb-3 px-2">Commerçant</th>
                      <th className="pb-3 px-2">Montant</th>
                      <th className="pb-3 px-2">Moyen de Paiement</th>
                      <th className="pb-3 px-2">Statut</th>
                      <th className="pb-3 px-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-medium">
                    {payments.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                          Aucun paiement enregistré pour le moment.
                        </td>
                      </tr>
                    ) : (
                      payments.map((tx: any) => (
                        <tr key={tx.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3 px-2 font-mono font-bold text-slate-900">{tx.id}</td>
                          <td className="py-3 px-2 font-bold text-slate-800">
                            {users.find((u: any) => u.id === tx.userId)?.businessName || users.find((u: any) => u.id === tx.userId)?.name || tx.userName || tx.client || 'Boutique Partenaire'}
                          </td>
                          <td className="py-3 px-2 font-bold text-emerald-700">
                            {typeof (tx.amountXof || tx.amount) === 'number' ? `${(tx.amountXof || tx.amount).toLocaleString('fr-FR')} FCFA` : (tx.amountXof || tx.amount || '0 FCFA')}
                          </td>
                          <td className="py-3 px-2 text-slate-600">
                            {tx.provider === 'WAVE' || tx.method === 'WAVE' ? 'Wave Mobile Money' : (tx.provider || tx.method || 'Wave Mobile Money')}
                          </td>
                          <td className="py-3 px-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                tx.status === 'PAID' || tx.status === 'VALIDATED' || tx.status === 'Validé'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : tx.status === 'PENDING' || tx.status === 'PENDING_CONFIRMATION' || tx.status === 'En attente'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {tx.status === 'PAID' || tx.status === 'VALIDATED' || tx.status === 'Validé' ? 'Validé' : tx.status === 'PENDING' || tx.status === 'PENDING_CONFIRMATION' || tx.status === 'En attente' ? 'En attente' : 'Rejeté'}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right">
                            {(tx.status === 'PENDING' || tx.status === 'PENDING_CONFIRMATION' || tx.status === 'En attente') && onApprovePayment ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => onApprovePayment(tx.id)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 transition cursor-pointer"
                                >
                                  Valider
                                </button>
                                {onRejectPayment && (
                                  <button
                                    onClick={() => onRejectPayment(tx.id)}
                                    className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold text-[11px] hover:bg-rose-100 transition cursor-pointer"
                                  >
                                    Rejeter
                                  </button>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 font-medium">Archivé</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================================
              VUE 4 : FORFAITS & GESTION DES TARIFS DYNAMIQUES
          ========================================================================= */}
          {activeMenu === 'Forfaits' && (
            <AdminPricingPlansView />
          )}

          {/* =========================================================================
              VUE 4B : DIFFUSION GROUPÉE (BROADCAST SECTEUR)
          ========================================================================= */}
          {activeMenu === 'Diffusion' && (
            <AdminBroadcastView onSuccess={onRefreshAll} />
          )}

          {/* =========================================================================
              VUE 4C : CODES COMMERCIAUX & AFFILIATION
          ========================================================================= */}
          {activeMenu === 'Affiliation' && (
            <AdminAffiliatesView />
          )}

          {/* =========================================================================
              VUE 5 : FACTURES & REÇUS COMMERÇANTS (Gestion complète & Envoi Wave)
          ========================================================================= */}
          {activeMenu === 'Factures' && (
            <AdminInvoicesReceiptsView
              payments={payments}
              users={users}
              onApprovePayment={onApprovePayment}
              onRefresh={onRefreshAll}
            />
          )}

          {/* =========================================================================
              VUE 6 : STUDIO IA, PARAMÈTRES & ASSISTANCE
          ========================================================================= */}
          {(activeMenu === 'Studio IA' || activeMenu === 'Paramètres' || activeMenu === 'Assistance') && (
            <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-black text-slate-900">
                  {activeMenu === 'Studio IA' && 'Moteur IA Gemini & Génération de Contenu'}
                  {activeMenu === 'Paramètres' && 'Configuration Système & Sécurité'}
                  {activeMenu === 'Assistance' && 'Assistance & Support aux Commerçants'}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeMenu === 'Studio IA' && 'Supervision de la génération de scripts commerciaux adaptés au marché local.'}
                  {activeMenu === 'Paramètres' && 'Gestion des clés API, des rôles et de la sécurité des données marchandes.'}
                  {activeMenu === 'Assistance' && 'Canaux d\'assistance WhatsApp et documentation de vente en ligne.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-800">Moteur IA Gemini (Server-side)</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">Opérationnel</span>
                  </div>
                  <p className="text-xs text-slate-500">Génération de textes publicitaires et scripts de closing Al Amin Ecom.</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-800">Passerelle Wave Sénégal</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">Connectée</span>
                  </div>
                  <p className="text-xs text-slate-500">Validation instantanée des abonnements commerçants.</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* =========================================================================
          MODALS : RECHERCHE, NOTIFICATIONS, PROFIL
      ========================================================================= */}
      {/* Search Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">Recherche Rapide Super Admin</h3>
              <button onClick={() => setShowSearchModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Rechercher un commerçant, un numéro Wave, une boutique..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]"
              />
            </div>
            <div className="text-xs text-slate-500 pt-2 space-y-2">
              <p className="font-bold text-[11px] text-slate-400 uppercase">Raccourcis Fréquents :</p>
              <div className="flex flex-wrap gap-2">
                <span onClick={() => { setSearchQuery('Mode'); setShowSearchModal(false); setActiveMenu('Commerçants'); }} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 cursor-pointer hover:bg-slate-200">#Commerces Mode</span>
                <span onClick={() => { setSearchQuery('Wave'); setShowSearchModal(false); setActiveMenu('Transactions'); }} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 cursor-pointer hover:bg-slate-200">#Paiements Wave</span>
                <span onClick={() => { setActiveMenu('Forfaits'); setShowSearchModal(false); }} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 cursor-pointer hover:bg-slate-200">#Forfaits Pro & VIP</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Modal */}
      {showNotificationsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Notifications Système</h3>
              <button onClick={() => setShowNotificationsModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">Aucune notification pour le moment.</p>
              ) : (
                notifications.map(n => (
                  <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-[#2ECC71] mt-1.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-800">{n.title}</p>
                      <p className="text-[10px] text-slate-400">{n.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Profil Super Administrateur</h3>
              <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#0B3D2E] text-white flex items-center justify-center font-bold text-lg">
                MA
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">{currentUser?.name || 'Mouhamadou Al Amin'}</h4>
                <p className="text-xs text-slate-500">{currentUser?.email || 'mouhamadoualaminn@gmail.com'}</p>
                <span className="inline-block mt-1 text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-100 text-[#0B3D2E]">
                  Super Administrateur • SunuPost
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 space-y-2">
              {onLogout && (
                <button
                  type="button"
                  id="admin-modal-logout-btn"
                  onClick={() => {
                    setShowProfileModal(false);
                    onLogout();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Se déconnecter de la Console</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
