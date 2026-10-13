import React from 'react';
import {
  Store,
  Sparkles,
  Flame,
  Package,
  CreditCard,
  History,
  User as UserIcon,
  Activity,
  Users,
  ShieldCheck,
  LogOut,
  Download,
  Lock,
  ChevronRight,
  ExternalLink,
  CalendarDays,
  Mail
} from 'lucide-react';
import { User, BusinessProfile, Subscription } from '../../types';
import { LogoSP } from '../LogoSP';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface AppSidebarProps {
  currentUser: User;
  profile: BusinessProfile | null;
  subscription: Subscription | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onOpenEditorialCalendar?: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  currentUser,
  profile,
  subscription,
  activeTab,
  setActiveTab,
  onLogout,
  onOpenEditorialCalendar
}) => {
  const { isInstallable, install } = usePWAInstall();

  const isAdmin = currentUser.role === 'ADMIN' || activeTab.startsWith('admin');
  const planName = subscription?.plan?.name || 'Essai Gratuit';
  const isPaid = subscription?.status === 'ACTIVE' && (subscription?.plan?.priceXof || 0) > 0;
  const isTrialExpired = !isAdmin && (subscription?.isTrialExpired || subscription?.status === 'EXPIRED') && !isPaid;
  const trialDaysLeft = subscription?.trialDaysLeft ?? 7;

  const handleClientTabClick = (tab: string) => {
    if (isTrialExpired && tab !== 'subscription' && tab !== 'profile') {
      setActiveTab('subscription');
      return;
    }
    setActiveTab(tab);
  };

  // If in admin-auth (unauthenticated login screen), we hide the sidebar so the login box is centered cleanly
  if (activeTab === 'admin-auth') {
    return null;
  }

  return (
    <aside
      id="app-desktop-sidebar"
      aria-label="Menu principal de navigation"
      className="hidden md:flex flex-col w-64 lg:w-72 shrink-0 bg-white border-r border-slate-200 h-screen sticky top-0 z-30 select-none shadow-xs"
    >
      {/* 1. Header with Logo & Platform Identity */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => setActiveTab(isAdmin ? 'admin-overview' : 'home')}
          title="Retourner à l'accueil"
        >
          <LogoSP size="md" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-lg tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                Sunu<span className="text-[#c85b28]">Post</span>
              </span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#fef5f0] text-[#c85b28] text-[9px] font-bold border border-[#f4d4b8]">
                SN
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">
              {isAdmin ? 'Console Super Admin' : 'Commerce & Vente WhatsApp'}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Status / Plan Card */}
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
        {isAdmin ? (
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-50 to-orange-50 border border-amber-200/80">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                Super Admin
              </span>
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            </div>
            <p className="text-xs font-bold text-slate-900 truncate">
              {currentUser.name}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Pilotage central & validations
            </p>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Formule active
              </span>
              {isPaid ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                  Actif
                </span>
              ) : isTrialExpired ? (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-black">
                  Expiré
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black">
                  {trialDaysLeft}j restants
                </span>
              )}
            </div>

            <div>
              <p className="text-xs font-extrabold text-slate-900">
                {planName}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                {profile?.businessName || 'Boutique active'}
              </p>
            </div>

            {!isPaid && (
              <button
                type="button"
                id="sidebar-btn-upgrade"
                onClick={() => setActiveTab('subscription')}
                className="w-full py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-[#c85b28] to-[#b24f21] hover:brightness-105 text-white text-[10px] font-bold flex items-center justify-center gap-1 transition shadow-2xs cursor-pointer"
              >
                <span>Passer au Pack Pro</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* 3. Navigation Links List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-black tracking-wider text-slate-400 uppercase">
          {isAdmin ? 'Gestion Plateforme' : 'Menu Principal'}
        </div>

        {isAdmin ? (
          /* =======================================================
             SUPER ADMIN NAVIGATION MENU (5 SECTIONS)
          ======================================================= */
          <>
            <button
              type="button"
              id="sidebar-admin-overview"
              onClick={() => setActiveTab('admin-overview')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'admin' || activeTab === 'admin-overview'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs shadow-amber-500/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Activity className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">Vue d'ensemble</span>
              {(activeTab === 'admin' || activeTab === 'admin-overview') && (
                <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
              )}
            </button>

            <button
              type="button"
              id="sidebar-admin-users"
              onClick={() => setActiveTab('admin-users')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'admin-users'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs shadow-amber-500/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">Gestion des Adhésions</span>
              {activeTab === 'admin-users' && (
                <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
              )}
            </button>

            <button
              type="button"
              id="sidebar-admin-ai"
              onClick={() => setActiveTab('admin-ai')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'admin-ai'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs shadow-amber-500/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">Gestion IA & Contenus</span>
              {activeTab === 'admin-ai' && (
                <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
              )}
            </button>

            <button
              type="button"
              id="sidebar-admin-payments"
              onClick={() => setActiveTab('admin-payments')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'admin-payments'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs shadow-amber-500/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">Vérification Paiements</span>
              {activeTab === 'admin-payments' && (
                <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
              )}
            </button>

            <button
              type="button"
              id="sidebar-admin-smtp"
              onClick={() => setActiveTab('admin-smtp')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'admin-smtp'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs shadow-amber-500/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">Emails & SMTP Resend</span>
              {activeTab === 'admin-smtp' && (
                <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />
              )}
            </button>
          </>
        ) : (
          /* =======================================================
             MERCHANT CLIENT NAVIGATION MENU
          ======================================================= */
          <>
            {/* 1. Accueil */}
            <button
              type="button"
              id="sidebar-nav-home"
              onClick={() => handleClientTabClick('home')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-[#c85b28] text-white shadow-xs shadow-[#c85b28]/30 font-black'
                  : isTrialExpired
                  ? 'text-slate-400 hover:text-slate-600'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <Store className="w-4 h-4 shrink-0" />}
              <span className="flex-1 truncate">Accueil & Tableau</span>
              {activeTab === 'home' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </button>

            {/* 2. Mes Idées de Vente */}
            <button
              type="button"
              id="sidebar-nav-ideas"
              onClick={() => handleClientTabClick('ideas')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'ideas'
                  ? 'bg-[#c85b28] text-white shadow-xs shadow-[#c85b28]/30 font-black'
                  : isTrialExpired
                  ? 'text-slate-400 hover:text-slate-600'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0" />}
              <span className="flex-1 truncate">Mes Idées de Vente</span>
              {activeTab === 'ideas' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </button>

            {/* 3. TikTok & Pubs Ads */}
            <button
              type="button"
              id="sidebar-nav-closing-ads"
              onClick={() => handleClientTabClick('closing-ads')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'closing-ads'
                  ? 'bg-[#c85b28] text-white shadow-xs shadow-[#c85b28]/30 font-black'
                  : isTrialExpired
                  ? 'text-slate-400 hover:text-slate-600'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <Flame className="w-4 h-4 text-amber-500 shrink-0" />}
              <span className="flex-1 truncate">TikTok & Pubs Ads</span>
              {activeTab === 'closing-ads' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </button>

            {/* 4. Catalogue & Fiches */}
            <button
              type="button"
              id="sidebar-nav-catalog"
              onClick={() => handleClientTabClick('catalog')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'catalog'
                  ? 'bg-[#c85b28] text-white shadow-xs shadow-[#c85b28]/30 font-black'
                  : isTrialExpired
                  ? 'text-slate-400 hover:text-slate-600'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <Package className="w-4 h-4 shrink-0" />}
              <span className="flex-1 truncate">Catalogue Produits</span>
              {activeTab === 'catalog' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </button>

            {/* Calendrier Éditorial Commercial */}
            <button
              type="button"
              id="sidebar-nav-calendar"
              onClick={() => onOpenEditorialCalendar?.()}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer text-slate-700 hover:text-slate-950 hover:bg-slate-100"
            >
              <CalendarDays className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="flex-1 truncate">Calendrier Éditorial</span>
            </button>

            {/* 5. Mon Abonnement */}
            <button
              type="button"
              id="sidebar-nav-subscription"
              onClick={() => handleClientTabClick('subscription')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'subscription'
                  ? 'bg-[#c85b28] text-white shadow-xs shadow-[#c85b28]/30 font-black'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">Mon Abonnement</span>
              {activeTab === 'subscription' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </button>

            {/* 6. Historique */}
            <button
              type="button"
              id="sidebar-nav-history"
              onClick={() => handleClientTabClick('history')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-[#c85b28] text-white shadow-xs shadow-[#c85b28]/30 font-black'
                  : isTrialExpired
                  ? 'text-slate-400 hover:text-slate-600'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <History className="w-4 h-4 shrink-0" />}
              <span className="flex-1 truncate">Historique</span>
              {activeTab === 'history' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </button>

            {/* 7. Profil Boutique */}
            <button
              type="button"
              id="sidebar-nav-profile"
              onClick={() => handleClientTabClick('profile')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-[#c85b28] text-white shadow-xs shadow-[#c85b28]/30 font-black'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <UserIcon className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">Profil Boutique</span>
              {activeTab === 'profile' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </button>
          </>
        )}
      </div>

      {/* 4. Footer with User Account & Logout */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/50 space-y-2">
        {!isAdmin && isInstallable && (
          <button
            type="button"
            onClick={install}
            className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-2xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Installer l'application</span>
          </button>
        )}

        <div className="p-2.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-xl text-white flex items-center justify-center text-xs font-black shrink-0 ${
                isAdmin ? 'bg-amber-600' : 'bg-[#c85b28]'
              }`}
            >
              {isAdmin ? '🛡️' : currentUser.firstName?.[0] || currentUser.name[0] || 'C'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate leading-tight">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-slate-500 truncate leading-tight mt-0.5">
                {isAdmin ? 'Super Administrateur' : profile?.businessName || currentUser.phone}
              </p>
            </div>
          </div>

          <button
            type="button"
            id="sidebar-btn-logout"
            onClick={onLogout}
            title="Se déconnecter"
            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
