import React from 'react';
import {
  Store,
  Sparkles,
  Flame,
  CreditCard,
  User as UserIcon,
  Activity,
  Users,
  ShieldCheck,
  Lock,
  History as HistoryIcon,
  Menu
} from 'lucide-react';
import { User, Subscription } from '../../types';

interface MobileBottomNavProps {
  currentUser: User;
  subscription: Subscription | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMobileMenu?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentUser,
  subscription,
  activeTab,
  setActiveTab,
  onOpenMobileMenu
}) => {
  const isAdmin = currentUser.role === 'ADMIN' || activeTab.startsWith('admin');
  const isPaid = subscription?.status === 'ACTIVE' && (subscription?.plan?.priceXof || 0) > 0;
  const isTrialExpired = !isAdmin && (subscription?.isTrialExpired || subscription?.status === 'EXPIRED') && !isPaid;

  const handleClientTabClick = (tab: string) => {
    if (isTrialExpired && tab !== 'subscription' && tab !== 'profile') {
      setActiveTab('subscription');
      return;
    }
    setActiveTab(tab);
  };

  // Hide mobile bottom nav during admin authentication login screen
  if (activeTab === 'admin-auth') {
    return null;
  }

  return (
    <nav
      id="mobile-fixed-bottom-nav"
      aria-label="Navigation mobile en bas de page"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-2 pt-1.5 pb-safe shadow-xl shadow-slate-900/10"
    >
      {isAdmin ? (
        /* =======================================================
           SUPER ADMIN MOBILE BOTTOM NAVIGATION (5 ONGLETS)
        ======================================================= */
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1">
          {/* 1. Vue d'ensemble */}
          <button
            id="mobile-admin-overview"
            onClick={() => setActiveTab('admin-overview')}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === 'admin' || activeTab === 'admin-overview'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span className="truncate">Accueil</span>
          </button>

          {/* 2. Adhésions */}
          <button
            id="mobile-admin-users"
            onClick={() => setActiveTab('admin-users')}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === 'admin-users'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span className="truncate">Adhésions</span>
          </button>

          {/* 3. Gestion IA */}
          <button
            id="mobile-admin-ai"
            onClick={() => setActiveTab('admin-ai')}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === 'admin-ai'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="truncate">Gestion IA</span>
          </button>

          {/* 4. Paiements */}
          <button
            id="mobile-admin-payments"
            onClick={() => setActiveTab('admin-payments')}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === 'admin-payments'
                ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span className="truncate">Paiements</span>
          </button>

          {/* 5. Tout le Menu */}
          <button
            id="mobile-admin-open-menu"
            onClick={() => onOpenMobileMenu?.()}
            className="flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-black text-amber-900 hover:bg-amber-100 transition-all cursor-pointer"
            aria-label="Afficher tout le menu administrateur"
          >
            <Menu className="w-4 h-4 text-amber-700" />
            <span className="truncate font-black">Menu</span>
          </button>
        </div>
      ) : (
        /* =======================================================
           MERCHANT CLIENT MOBILE BOTTOM NAVIGATION (5 ONGLETS)
        ======================================================= */
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1">
          {/* 1. Accueil */}
          <button
            id="mobile-nav-home"
            onClick={() => handleClientTabClick('home')}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === 'home'
                ? 'bg-[#c85b28] text-white shadow-xs font-black'
                : isTrialExpired
                ? 'text-slate-400 hover:text-slate-600'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {isTrialExpired ? <Lock className="w-4 h-4 text-red-500" /> : <Store className="w-4 h-4" />}
            <span className="truncate">Accueil</span>
          </button>

          {/* 2. Idées */}
          <button
            id="mobile-nav-ideas"
            onClick={() => handleClientTabClick('ideas')}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === 'ideas'
                ? 'bg-[#c85b28] text-white shadow-xs font-black'
                : isTrialExpired
                ? 'text-slate-400 hover:text-slate-600'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {isTrialExpired ? <Lock className="w-4 h-4 text-red-500" /> : <Sparkles className="w-4 h-4" />}
            <span className="truncate">Idées</span>
          </button>

          {/* 3. Closing WhatsApp & Ads */}
          <button
            id="mobile-nav-closing"
            onClick={() => handleClientTabClick('closing')}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === 'closing' || activeTab === 'closing-ads'
                ? 'bg-[#c85b28] text-white shadow-xs font-black'
                : isTrialExpired
                ? 'text-slate-400 hover:text-slate-600'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {isTrialExpired ? <Lock className="w-4 h-4 text-red-500" /> : <Flame className="w-4 h-4 text-amber-500" />}
            <span className="truncate">Closing</span>
          </button>

          {/* 4. Abonnement Wave */}
          <button
            id="mobile-nav-wave-sub"
            onClick={() => handleClientTabClick('subscription')}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === 'subscription'
                ? 'bg-emerald-700 text-white shadow-xs font-black'
                : 'text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span className="truncate">{isPaid ? 'Abonnement' : 'Wave 4900F'}</span>
          </button>

          {/* 5. Tout le Menu Principal */}
          <button
            id="mobile-nav-all-menu"
            onClick={() => onOpenMobileMenu?.()}
            className="flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-black text-slate-800 hover:bg-slate-100 transition-all cursor-pointer"
            aria-label="Afficher tout le menu principal"
          >
            <Menu className="w-4 h-4 text-[#c85b28]" />
            <span className="truncate font-black text-[#c85b28]">Menu</span>
          </button>
        </div>
      )}
    </nav>
  );
};
