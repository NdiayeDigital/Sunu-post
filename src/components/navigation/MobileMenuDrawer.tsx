import React from 'react';
import {
  X,
  Store,
  Sparkles,
  Flame,
  Package,
  CalendarDays,
  CreditCard,
  History,
  User as UserIcon,
  Activity,
  Users,
  ShieldCheck,
  Mail,
  LogOut,
  Layers,
  Radio,
  Sliders,
  ShieldAlert,
  MessageSquare,
  Lock,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { User, BusinessProfile, Subscription } from '../../types';
import { LogoSP } from '../LogoSP';
import { WAVE_PAYMENT_URL } from '../WaveLogo';

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  profile: BusinessProfile | null;
  subscription: Subscription | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onOpenEditorialCalendar?: () => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  isOpen,
  onClose,
  currentUser,
  profile,
  subscription,
  activeTab,
  setActiveTab,
  onLogout,
  onOpenEditorialCalendar
}) => {
  if (!isOpen) return null;

  const isAdmin = currentUser.role === 'ADMIN' || activeTab.startsWith('admin');
  const planName = subscription?.plan?.name || 'Essai Gratuit';
  const isPaid = subscription?.status === 'ACTIVE' && (subscription?.plan?.priceXof || 0) > 0;
  const isTrialExpired = !isAdmin && (subscription?.isTrialExpired || subscription?.status === 'EXPIRED') && !isPaid;
  const trialDaysLeft = subscription?.trialDaysLeft ?? 7;

  const handleNavClick = (tab: string) => {
    if (isTrialExpired && tab !== 'subscription' && tab !== 'profile') {
      setActiveTab('subscription');
    } else {
      setActiveTab(tab);
    }
    onClose();
  };

  const handleCalendarClick = () => {
    onClose();
    onOpenEditorialCalendar?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Menu principal complet">
      {/* Backdrop sombre */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Slide-over Drawer Menu */}
      <div className="relative w-full max-w-xs sm:max-w-sm bg-white h-full flex flex-col shadow-2xl z-10 overflow-hidden animate-in slide-in-from-left duration-200">
        {/* 1. Header du Menu */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <LogoSP size="sm" />
            <div>
              <div className="flex items-center gap-1">
                <span className="font-black text-base tracking-tight text-slate-900">
                  Sunu<span className="text-[#c85b28]">Post</span>
                </span>
                <span className="px-1.5 py-0.2 rounded bg-[#fef5f0] text-[#c85b28] text-[9px] font-bold border border-[#f4d4b8]">
                  SN
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                {isAdmin ? 'Console Super Admin' : 'Commerce & Vente WhatsApp'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition cursor-pointer"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Profil & Statut d'Abonnement */}
        <div className="p-4 border-b border-slate-100 bg-linear-to-b from-slate-50/40 to-white">
          {isAdmin ? (
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                  Super Administrateur
                </span>
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              </div>
              <p className="text-xs font-bold text-slate-900 truncate">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">
                {currentUser.phone || currentUser.email}
              </p>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900 truncate">
                    {profile?.businessName || currentUser.name || 'Ma Boutique'}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {profile?.neighborhood || 'Dakar, Sénégal'}
                  </p>
                </div>
                {isPaid ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black shrink-0">
                    Pro Actif
                  </span>
                ) : isTrialExpired ? (
                  <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black shrink-0">
                    Expiré
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold shrink-0">
                    Essai {trialDaysLeft}j
                  </span>
                )}
              </div>

              {!isPaid && (
                <button
                  type="button"
                  onClick={() => handleNavClick('subscription')}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-linear-to-r from-emerald-600 to-teal-700 text-white text-xs font-bold flex items-center justify-between cursor-pointer shadow-xs active:scale-95 transition"
                >
                  <span className="flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Choisir offre Wave (4 900 F)</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* 3. Liste Complète des Liens du Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <div className="px-3 pb-1 text-[10px] font-black tracking-wider text-slate-400 uppercase">
            {isAdmin ? 'Pilotage & Administration' : 'Menu Principal SunuPost'}
          </div>

          {isAdmin ? (
            /* Menu Super Admin */
            <>
              <button
                type="button"
                onClick={() => handleNavClick('admin-overview')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin' || activeTab === 'admin-overview'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Activity className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">1. Tableau de Bord Central</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('admin-users')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin-users'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Users className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">2. Gestion des Adhésions & Marchands</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('admin-ai')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin-ai'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">3. Gestion IA & Publications</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('admin-payments')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin-payments'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <CreditCard className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">4. Règlements Wave & Validations</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('admin-smtp')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin-smtp'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Mail className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">5. Configuration SMTP & Emails</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('admin-categories')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin-categories'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">6. Catégories & Secteurs Métier</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('admin-broadcast')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin-broadcast'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Radio className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">7. Diffusion WhatsApp Broadcast</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('admin-plans')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin-plans'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Sliders className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">8. Tarifs & Forfaits</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('admin-audit')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'admin-audit'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ShieldAlert className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="flex-1 truncate">9. Journal d'Audit & Sécurité</span>
              </button>
            </>
          ) : (
            /* Menu Marchand / Client */
            <>
              {/* 1. Accueil */}
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'home'
                    ? 'bg-[#c85b28] text-white shadow-xs font-black'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <span className="flex-1 truncate">Accueil & Planning</span>
              </button>

              {/* 2. Idées de Vente */}
              <button
                type="button"
                onClick={() => handleNavClick('ideas')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'ideas'
                    ? 'bg-[#c85b28] text-white shadow-xs font-black'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0 text-emerald-600" />}
                <span className="flex-1 truncate">Mes Idées de Vente (WhatsApp)</span>
              </button>

              {/* 3. TikTok & Ads */}
              <button
                type="button"
                onClick={() => handleNavClick('closing-ads')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'closing-ads'
                    ? 'bg-[#c85b28] text-white shadow-xs font-black'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <Flame className="w-4 h-4 shrink-0 text-amber-500" />}
                <span className="flex-1 truncate">TikTok & Scénarios Pubs</span>
              </button>

              {/* 4. Catalogue Produits */}
              <button
                type="button"
                onClick={() => handleNavClick('catalog')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'catalog'
                    ? 'bg-[#c85b28] text-white shadow-xs font-black'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <Package className="w-4 h-4 shrink-0 text-indigo-600" />}
                <span className="flex-1 truncate">Catalogue Produits</span>
              </button>

              {/* 5. Assistant de Closing */}
              <button
                type="button"
                onClick={() => handleNavClick('closing')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'closing'
                    ? 'bg-[#c85b28] text-white shadow-xs font-black'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <MessageSquare className="w-4 h-4 shrink-0 text-teal-600" />}
                <span className="flex-1 truncate">Assistant de Closing WhatsApp</span>
              </button>

              {/* 6. Calendrier Éditorial */}
              <button
                type="button"
                onClick={handleCalendarClick}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer text-slate-700 hover:bg-slate-100"
              >
                <CalendarDays className="w-4 h-4 shrink-0 text-emerald-600" />
                <span className="flex-1 truncate">Calendrier Éditorial Commercial</span>
              </button>

              {/* 7. Mon Abonnement */}
              <button
                type="button"
                onClick={() => handleNavClick('subscription')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'subscription'
                    ? 'bg-[#c85b28] text-white shadow-xs font-black'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <CreditCard className="w-4 h-4 shrink-0 text-sky-600" />
                <span className="flex-1 truncate">Mon Abonnement & Paiement Wave</span>
                {isPaid && <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Actif</span>}
              </button>

              {/* 8. Historique */}
              <button
                type="button"
                onClick={() => handleNavClick('history')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'history'
                    ? 'bg-[#c85b28] text-white shadow-xs font-black'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isTrialExpired ? <Lock className="w-4 h-4 text-red-500 shrink-0" /> : <History className="w-4 h-4 shrink-0 text-slate-500" />}
                <span className="flex-1 truncate">Historique des Publications</span>
              </button>

              {/* 9. Profil Boutique */}
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-[#c85b28] text-white shadow-xs font-black'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <UserIcon className="w-4 h-4 shrink-0 text-slate-600" />
                <span className="flex-1 truncate">Profil Boutique & Paramètres</span>
              </button>
            </>
          )}
        </div>

        {/* 4. Footer: Support WhatsApp & Déconnexion */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
          {/* Support WhatsApp direct */}
          <a
            href="https://wa.me/221776064596"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-bold transition shadow-2xs"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span>Support WhatsApp : +221 77 606 45 96</span>
          </a>

          {/* Déconnexion */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </div>
    </div>
  );
};
