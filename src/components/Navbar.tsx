import React, { useState } from 'react';
import {
  Sparkles,
  Store,
  ShieldCheck,
  CreditCard,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Package,
  Download,
  Layers,
  Users,
  Activity,
  Lock,
  Flame,
  History as HistoryIcon,
  CalendarDays,
  Clock,
  Menu
} from 'lucide-react';
import { User, BusinessProfile, Subscription } from '../types';
import { LogoSP } from './LogoSP';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useUserGmtClock } from '../utils/timezoneHelper';

interface NavbarProps {
  currentUser: User;
  profile: BusinessProfile | null;
  subscription: Subscription | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onOpenEditorialCalendar?: () => void;
  onOpenMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  profile,
  subscription,
  activeTab,
  setActiveTab,
  onLogout,
  onOpenEditorialCalendar,
  onOpenMobileMenu
}) => {
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const { isInstallable, install } = usePWAInstall();
  const clock = useUserGmtClock();

  const planName = subscription?.plan?.name || 'Essai Gratuit';
  const isPaid = subscription?.status === 'ACTIVE' && (subscription?.plan?.priceXof || 0) > 0;
  const isAdmin = currentUser.role === 'ADMIN' || activeTab.startsWith('admin');
  const isTrialExpired = !isAdmin && (subscription?.isTrialExpired || subscription?.status === 'EXPIRED') && !isPaid;
  const trialDaysLeft = subscription?.trialDaysLeft ?? 7;

  const getTabTitle = () => {
    switch (activeTab) {
      case 'home':
        return { title: 'Accueil & Planning', subtitle: 'Vos publications et idées de la semaine' };
      case 'ideas':
        return { title: 'Mes Idées de Vente', subtitle: 'Publications rédigées prêtes à poster sur WhatsApp' };
      case 'closing-ads':
        return { title: 'TikTok & Pubs Ads', subtitle: 'Scénarios vidéo et argumentaires de vente' };
      case 'catalog':
        return { title: 'Catalogue Produits', subtitle: 'Gestion de vos articles et fiches commerciales' };
      case 'subscription':
        return { title: 'Mon Abonnement', subtitle: 'Formules Pro et règlements sécurisés par Wave' };
      case 'history':
        return { title: 'Historique des Publications', subtitle: 'Archives de vos contenus partagés' };
      case 'profile':
        return { title: 'Profil Boutique', subtitle: 'Coordonnées de votre commerce et numéro WhatsApp' };
      case 'admin':
      case 'admin-overview':
        return { title: 'Console Super Admin', subtitle: 'Vue globale, KPIs et métriques de pilotage' };
      case 'admin-users':
        return { title: 'Gestion des Adhésions', subtitle: 'Commerçants inscrits, forfaits et statuts' };
      case 'admin-ai':
        return { title: 'Gestion IA & Contenus', subtitle: 'Générateur de publications et distribution par secteur' };
      case 'admin-payments':
        return { title: 'Vérification des Paiements', subtitle: 'Transactions Wave et validations manuelles' };
      case 'admin-profile':
      case 'admin-audit':
        return { title: 'Profil & Journal d\'Audit', subtitle: 'Sécurité et historique des actions d\'administration' };
      default:
        return { title: 'SunuPost Sénégal', subtitle: 'Assistance commerciale pour commerçants' };
    }
  };

  const headerInfo = getTabTitle();

  // If in admin-auth screen: show simple secure portal banner
  if (activeTab === 'admin-auth') {
    return (
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => {
              window.location.hash = '';
              setActiveTab('home');
            }}
          >
            <LogoSP size="md" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base sm:text-lg tracking-tight text-slate-900">
                  Sunu<span className="text-[#c85b28]">Post</span>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold">
                  Portail Sécurisé
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-normal">
                Authentification Super Administrateur
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              window.location.hash = '';
              setActiveTab('home');
            }}
            className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
          >
            ← Retour à l'accueil
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="w-full px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-3">
        {/* Mobile View: Menu Button + Logo + Platform Name */}
        <div className="md:hidden flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="btn-navbar-mobile-drawer-toggle"
            onClick={() => onOpenMobileMenu?.()}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition cursor-pointer border border-slate-200 shadow-2xs"
            aria-label="Afficher tout le menu"
            title="Afficher tout le menu principal"
          >
            <Menu className="w-4 h-4 text-[#c85b28]" />
          </button>

          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setActiveTab(isAdmin ? 'admin-overview' : 'home')}
            id="brand-logo-mobile-btn"
          >
            <LogoSP size="sm" />
            <div>
              <div className="flex items-center gap-1">
                <span className="font-black text-sm tracking-tight text-slate-900">
                  Sunu<span className="text-[#c85b28]">Post</span>
                </span>
                <span className="px-1 py-0.1 rounded bg-[#fef5f0] text-[#c85b28] text-[8px] font-bold border border-[#f4d4b8]">
                  SN
                </span>
              </div>
              <p className="text-[10px] text-slate-500 truncate max-w-[100px]">
                {isAdmin ? 'Super Admin' : profile?.businessName || 'Commerçant'}
              </p>
            </div>
          </div>
        </div>

        {/* Desktop View: Current Section Title & Breadcrumb (Since menu is on the left) */}
        <div className="hidden md:flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-extrabold text-slate-900 tracking-tight">
              {headerInfo.title}
            </h1>
            {isAdmin && (
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-black border border-amber-300">
                Super Admin
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 font-normal">
            {headerInfo.subtitle}
          </p>
        </div>

        {/* Right Actions: Plan Status, PWA install, Account Dropdown */}
        <div className="flex items-center gap-2">
          {/* PWA Install Button */}
          {!isAdmin && isInstallable && (
            <button
              type="button"
              onClick={install}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-bold hover:bg-emerald-100 transition shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Installer PWA</span>
            </button>
          )}

          {/* Merchant Plan Status Badge */}
          {!isAdmin && (
            <button
              type="button"
              id="btn-nav-subscription"
              onClick={() => setActiveTab('subscription')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isPaid
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100 shadow-2xs'
                  : isTrialExpired
                  ? 'bg-red-50 border-red-300 text-red-700 hover:bg-red-100 animate-pulse font-bold'
                  : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
              }`}
            >
              {isPaid ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-bold">{planName}</span>
                </>
              ) : isTrialExpired ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-red-600" />
                  <span>Essai expiré</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span>Essai ({trialDaysLeft}j restants)</span>
                </>
              )}
            </button>
          )}

          {/* Live User GMT Clock Chip */}
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-mono font-bold shadow-2xs"
            title={`Heure locale synchronisée : ${clock.fullLabel}`}
          >
            <Clock className="w-3.5 h-3.5 text-emerald-600 animate-pulse shrink-0" />
            <span className="tabular-nums">{clock.timeString}</span>
            <span className="text-[10px] font-bold text-slate-500 bg-slate-200/80 px-1 py-0.2 rounded font-sans uppercase">
              {clock.gmtOffsetLabel}
            </span>
          </div>

          {/* Bouton Mobile : Afficher Tout le Menu sur Téléphone Portable */}
          <button
            type="button"
            id="btn-navbar-open-mobile-menu"
            onClick={() => onOpenMobileMenu?.()}
            className="md:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#c85b28] hover:bg-[#b34e1e] active:scale-95 text-white text-xs font-black shadow-xs transition cursor-pointer"
            aria-label="Afficher tout le menu principal"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>

          {/* User / Admin Account Dropdown */}
          <div className="relative">
            <button
              type="button"
              id="btn-account-menu"
              onClick={() => setShowAccountMenu(!showAccountMenu)}
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-xl text-left transition-all shadow-2xs cursor-pointer"
            >
              <div
                className={`w-7 h-7 rounded-lg text-white flex items-center justify-center text-xs font-black shrink-0 ${
                  isAdmin ? 'bg-amber-600' : 'bg-[#c85b28]'
                }`}
              >
                {isAdmin ? '🛡️' : currentUser.firstName?.[0] || currentUser.name[0] || 'C'}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[110px] md:max-w-[140px]">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 font-medium leading-tight truncate max-w-[110px] md:max-w-[140px]">
                  {isAdmin ? 'Super Administrateur' : profile?.businessName || 'Boutique'}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>

            {showAccountMenu && (
              <div className="absolute right-0 mt-2 w-64 sm:w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-from-top-2 duration-150">
                <div className="px-3 py-2.5 border-b border-slate-100 mb-1 bg-slate-50 rounded-xl">
                  <div className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</div>
                  <div className="text-[11px] text-slate-500 font-normal truncate">{currentUser.email}</div>
                  <div className="text-[11px] text-slate-500 font-normal truncate">{currentUser.phone}</div>
                  <div
                    className={`mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold truncate max-w-full ${
                      isAdmin ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {isAdmin ? '🛡️ Accès Super Admin Actif' : profile?.businessName || 'Boutique active'}
                  </div>
                </div>

                <div className="space-y-1">
                  {isAdmin ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('admin-overview');
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-bold text-slate-800 hover:bg-amber-50 hover:text-amber-900 transition-colors"
                      >
                        <Activity className="w-4 h-4 text-amber-600" />
                        <span>Vue d'ensemble</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('admin-users');
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <Users className="w-4 h-4 text-blue-600" />
                        <span>Gestion des Adhésions</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('admin-ai');
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        <span>Gestion IA & Contenus</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('admin-payments');
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        <span>Vérification Paiements</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        id="nav-menu-profile"
                        onClick={() => {
                          setActiveTab('profile');
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-slate-500" />
                        <span>Mon Profil & Boutique</span>
                      </button>

                      <button
                        type="button"
                        id="nav-menu-products"
                        onClick={() => {
                          setActiveTab('catalog');
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <Package className="w-4 h-4 text-slate-500" />
                        <span>Catalogue Produits</span>
                      </button>

                      <button
                        type="button"
                        id="nav-menu-editorial-calendar"
                        onClick={() => {
                          setShowAccountMenu(false);
                          if (onOpenEditorialCalendar) {
                            onOpenEditorialCalendar();
                          } else {
                            setActiveTab('home');
                          }
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <CalendarDays className="w-4 h-4 text-emerald-600" />
                        <span>Mon Calendrier Éditorial</span>
                      </button>

                      <button
                        type="button"
                        id="nav-menu-sub"
                        onClick={() => {
                          setActiveTab('subscription');
                          setShowAccountMenu(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <CreditCard className="w-4 h-4 text-slate-500" />
                        <span>Mon Abonnement ({planName})</span>
                      </button>
                    </>
                  )}

                  <div className="h-px bg-slate-100 my-1" />

                  <button
                    type="button"
                    id="btn-logout"
                    onClick={() => {
                      setShowAccountMenu(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs text-rose-600 hover:bg-rose-50 transition-colors font-bold cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>{isAdmin ? 'Quitter Admin (Déconnexion)' : 'Se déconnecter'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
