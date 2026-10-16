import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ArrowLeft, Sparkles, MessageCircle, Clock, AlertTriangle, RefreshCw } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { AppSidebar } from './components/navigation/AppSidebar';
import { MobileBottomNav } from './components/navigation/MobileBottomNav';
import { HomeView } from './components/HomeView';
import { WeeklyIdeasView } from './components/WeeklyIdeasView';
import { CampaignsView } from './components/CampaignsView';
import { SubscriptionView } from './components/SubscriptionView';
import { ProfileView } from './components/ProfileView';
import { HistoryView } from './components/HistoryView';
import { ClosingAssistantView } from './components/ClosingAssistantView';
import { ClosingAdsStudioView } from './components/ClosingAdsStudioView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { LandingView } from './components/LandingView';
import { LogoSP } from './components/LogoSP';
import { ProductCatalogView } from './components/ProductCatalogView';
import { WhatsAppSupportButton } from './components/WhatsAppSupportButton';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { PWAUpdateToast } from './components/PWAUpdateToast';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CGUModal } from './components/legal/CGUModal';
import { 
  PrivacyPolicyModal, 
  TermsOfServiceModal, 
  CookiePolicyModal, 
  RefundPolicyModal, 
  LegalNoticeModal,
  CookieConsentBanner,
  DataPrivacySettingsModal
} from './components/legal';
import { executeWaveRedirect, DEFAULT_WAVE_URL } from './utils/paymentRedirect';
import { MobileMenuDrawer } from './components/navigation/MobileMenuDrawer';
import { AwaitingValidationScreen } from './components/auth/AwaitingValidationScreen';
import { 
  saveAssignmentsOffline, 
  loadAssignmentsOffline, 
  saveProfileOffline, 
  loadProfileOffline,
  offlineStorage,
  saveUserSession,
  loadUserSession,
  clearUserSession,
  saveUserCredentials,
  getSavedCredentials
} from './utils/offlineStorage';
import { User, BusinessProfile, Subscription, ContentAssignment, FeedbackResult, EditorialSchedule } from './types';
import { INITIAL_USERS, INITIAL_PROFILES } from './data/seedData';
import { useWeeklyNotifications } from './hooks/useWeeklyNotifications';
import { WeeklyNotificationBanner } from './components/WeeklyNotificationBanner';
import { EditorialCalendarModal } from './components/EditorialCalendarModal';
import { supabase } from './lib/supabase';
import { safeFetchJson } from './utils/safeFetch';
import { SuspendedAccountScreen } from './components/auth/SuspendedAccountScreen';

const GUEST_VISITOR: User = {
  id: 'usr_guest_visitor',
  email: '',
  phone: '',
  name: 'Visiteur',
  firstName: 'Visiteur',
  lastName: '',
  role: 'ENTREPRENEUR',
  status: 'ACTIVE',
  createdAt: '2026-09-01T00:00:00Z'
};

export default function App() {
  // Initialize state from local session storage so refreshing keeps the user logged in
  const [viewMode, setViewMode] = React.useState<'landing' | 'app'>(() => {
    if (typeof window !== 'undefined') {
      const host = window.location.hostname.toLowerCase();
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      if (host.includes('admin') || path.includes('admin') || hash.includes('admin') || search.includes('admin')) {
        return 'app';
      }
    }
    const session = loadUserSession();
    // Resume app session whenever a valid authenticated merchant user is stored locally
    if (session.user && session.user.id && session.user.role !== 'ADMIN' && session.user.id !== 'usr_guest_demo' && !session.user.name?.toLowerCase().includes('invité')) {
      return 'app';
    }
    return 'landing';
  });

  const [currentUser, setCurrentUser] = React.useState<User>(() => {
    // Only check admin session if explicitly visiting the admin route
    if (typeof window !== 'undefined') {
      const host = window.location.hostname.toLowerCase();
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      const isAdminRoute = host.includes('admin') || path.includes('admin') || hash.includes('admin') || search.includes('admin');
      if (isAdminRoute) {
        try {
          const adminSessionStr = localStorage.getItem('sunupost_admin_session');
          if (adminSessionStr) {
            const parsed = JSON.parse(adminSessionStr);
            if (parsed && (parsed.token || parsed.role === 'SUPER_ADMIN' || parsed.adminId)) {
              const adminUser = INITIAL_USERS.find(u => u.role === 'ADMIN');
              if (adminUser) return adminUser;
            }
          }
        } catch {}
      }
    }
    const session = loadUserSession();
    if (session.user && session.user.id && session.user.role !== 'ADMIN' && session.user.id !== 'usr_guest_demo' && !session.user.name?.toLowerCase().includes('invité')) {
      return session.user;
    }
    return GUEST_VISITOR;
  });

  const [profile, setProfile] = React.useState<BusinessProfile | null>(() => {
    const session = loadUserSession();
    if (session.user && session.user.role === 'ADMIN') return null;
    return session.profile || null;
  });

  const [subscription, setSubscription] = React.useState<Subscription | null>(() => {
    const session = loadUserSession();
    if (session.user && session.user.role === 'ADMIN') return null;
    return session.subscription || null;
  });

  const [assignments, setAssignments] = React.useState<ContentAssignment[]>(() => {
    return loadAssignmentsOffline();
  });

  const [activeTab, setActiveTab] = React.useState<string>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      const isAdminRoute = path.includes('/admin') || hash.includes('admin') || search.includes('admin=true');

      if (isAdminRoute) {
        let hasValidAdmin = false;
        try {
          const adminSessionStr = localStorage.getItem('sunupost_admin_session');
          if (adminSessionStr) {
            const parsed = JSON.parse(adminSessionStr);
            if (parsed && (parsed.token || parsed.role === 'SUPER_ADMIN' || parsed.adminId)) {
              hasValidAdmin = true;
            }
          }
        } catch {}

        if (hasValidAdmin) {
          return 'admin';
        } else {
          // Redirect unauthenticated visitor to #admin-auth
          if (hash !== '#admin-auth') {
            window.location.hash = '#admin-auth';
          }
          return 'admin-auth';
        }
      }
    }
    const session = loadUserSession();
    if (session.user && session.user.role !== 'ADMIN') {
      return session.activeTab || 'home';
    }
    return 'home';
  });

  const [showCGUModal, setShowCGUModal] = React.useState<boolean>(false);
  const [showPrivacyModal, setShowPrivacyModal] = React.useState<boolean>(false);
  const [showTOSModal, setShowTOSModal] = React.useState<boolean>(false);
  const [showCookiePolicyModal, setShowCookiePolicyModal] = React.useState<boolean>(false);
  const [showRefundModal, setShowRefundModal] = React.useState<boolean>(false);
  const [showLegalNoticeModal, setShowLegalNoticeModal] = React.useState<boolean>(false);
  const [showDataPrivacySettingsModal, setShowDataPrivacySettingsModal] = React.useState<boolean>(false);
  const [showEditorialCalendarModal, setShowEditorialCalendarModal] = React.useState<boolean>(false);
  const [showMobileMenu, setShowMobileMenu] = React.useState<boolean>(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  // Hook for automated local weekly push notifications
  const { activeAlert: activeWeeklyAlert, dismissAlert: dismissWeeklyAlert } = useWeeklyNotifications(
    profile,
    assignments.length
  );

  // Immediate purge of any legacy "Commerçant Invité" demo session
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const activeUserStr = localStorage.getItem('sunupost_session_user');
      if (activeUserStr && (activeUserStr.includes('usr_guest_demo') || activeUserStr.includes('Invité') || activeUserStr.includes('invité'))) {
        localStorage.removeItem('sunupost_session_user');
        localStorage.removeItem('sunupost_session_active');
        localStorage.removeItem('sunupost_session_view_mode');
        clearUserSession();
        setViewMode('landing');
      }
    }
  }, []);

  // Auto-sync active session state to localStorage on every state change (Merchants only)
  React.useEffect(() => {
    if (viewMode === 'app' && currentUser && currentUser.role !== 'ADMIN' && currentUser.id !== 'usr_guest_demo') {
      saveUserSession({
        user: currentUser,
        profile,
        subscription,
        viewMode: 'app',
        activeTab
      });
    }
  }, [currentUser, profile, subscription, viewMode, activeTab]);

  // Direct /admin or #admin URL detection & Super Admin isolation
  React.useEffect(() => {
    const checkAdminPath = () => {
      if (typeof window === 'undefined') return;
      const host = window.location.hostname.toLowerCase();
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();

      const isAdminRoute = host.includes('admin') || path.includes('admin') || hash.includes('admin') || search.includes('admin');

      // Check if valid authenticated admin session exists in localStorage
      let hasValidAdminSession = false;
      const adminSessionStr = localStorage.getItem('sunupost_admin_session');
      if (adminSessionStr) {
        try {
          const parsed = JSON.parse(adminSessionStr);
          if (parsed && (parsed.token || parsed.role === 'SUPER_ADMIN' || parsed.adminId)) {
            hasValidAdminSession = true;
            const adminUser = INITIAL_USERS.find(u => u.role === 'ADMIN');
            if (adminUser) {
              setCurrentUser(adminUser);
              setProfile(null);
              setSubscription(null);
            }
          }
        } catch (e) {
          hasValidAdminSession = false;
        }
      }

      if (isAdminRoute) {
        setViewMode('app');
        if (hasValidAdminSession) {
          // Admin has authenticated access: grant access to #admin
          setActiveTab('admin');
          if (hash === '#admin-auth' || hash === '#admin-login') {
            window.location.hash = '#admin';
          }
        } else {
          // Visitor has NO admin access: redirect to #admin-auth
          setActiveTab('admin-auth');
          if (hash !== '#admin-auth') {
            window.location.hash = '#admin-auth';
          }
          setCurrentUser({
            id: 'usr_admin_unauth',
            email: '',
            phone: '',
            name: '',
            firstName: '',
            lastName: '',
            role: 'ADMIN',
            status: 'ACTIVE',
            createdAt: new Date().toISOString()
          });
          setProfile(null);
          setSubscription(null);
        }
        return;
      }

      // If NOT on an admin route, but user is authenticated as Admin:
      if (hasValidAdminSession) {
        setViewMode('app');
        setActiveTab('admin');
        window.location.hash = '#admin';
        return;
      }

      // If the user is a merchant who previously logged in:
      const session = loadUserSession();
      const isExplicitlyLoggedIn = localStorage.getItem('sunupost_session_active') === 'true';
      if (session.user && session.user.role !== 'ADMIN' && session.user.id !== 'usr_guest_demo' && isExplicitlyLoggedIn) {
        setViewMode('app');
        return;
      }

      // Otherwise, the default view is ALWAYS the public landing page (before registration)
      setViewMode('landing');
    };

    checkAdminPath();
    window.addEventListener('popstate', checkAdminPath);
    window.addEventListener('hashchange', checkAdminPath);

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NAVIGATE_TAB' && event.data.tab) {
        setViewMode('app');
        setActiveTab(event.data.tab);
      }
    };
    navigator.serviceWorker?.addEventListener('message', handleSwMessage);

    return () => {
      window.removeEventListener('popstate', checkAdminPath);
      window.removeEventListener('hashchange', checkAdminPath);
      navigator.serviceWorker?.removeEventListener('message', handleSwMessage);
    };
  }, []);

  // Strict 7-day Free Trial Hard Stop Enforcement
  React.useEffect(() => {
    if (viewMode === 'app' && currentUser?.role !== 'ADMIN') {
      const isPaid = subscription?.status === 'ACTIVE' && (subscription?.plan?.priceXof || 0) > 0;
      const isExpired = subscription?.isTrialExpired || subscription?.status === 'EXPIRED';
      if (!isPaid && isExpired && activeTab !== 'subscription' && activeTab !== 'profile') {
        setActiveTab('subscription');
      }
    }
  }, [viewMode, currentUser, subscription, activeTab]);

  // Synchronisation dynamique en temps réel entre la console Super Admin et l'espace Commerçant
  // Détecte automatiquement l'approbation du paiement par l'administrateur sans forcer le rechargement
  React.useEffect(() => {
    if (viewMode === 'app' && currentUser?.role !== 'ADMIN' && currentUser?.id) {
      const isPending = subscription?.paymentStatus === 'PENDING_ADMIN' || subscription?.status === 'PENDING_VALIDATION';
      if (!isPending) return;

      const interval = setInterval(async () => {
        try {
          const json = await safeFetchJson(`/api/auth/me?userId=${currentUser.id}`, {
            headers: { 'x-user-id': currentUser.id }
          });
          if (json.success && json.data?.subscription) {
            const remoteSub = json.data.subscription;
            if (remoteSub.status === 'ACTIVE' || remoteSub.paymentStatus === 'APPROVED') {
              setSubscription(remoteSub);
              if (json.data.user) setCurrentUser(json.data.user);
              if (json.data.profile) setProfile(json.data.profile);
            }
          }
        } catch {
          // Ignorer les micro-coupures réseau
        }
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [viewMode, currentUser?.id, currentUser?.role, subscription?.paymentStatus, subscription?.status]);

  // Always scroll to top when changing tabs or views
  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeTab, viewMode]);

  // Close active subview and return to home
  const handleCloseView = React.useCallback(() => {
    setActiveTab('home');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  // Keyboard shortcut listener for Escape key to close/exit active modals or subview
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showCGUModal) { setShowCGUModal(false); return; }
        if (showPrivacyModal) { setShowPrivacyModal(false); return; }
        if (showTOSModal) { setShowTOSModal(false); return; }
        if (showCookiePolicyModal) { setShowCookiePolicyModal(false); return; }
        if (showRefundModal) { setShowRefundModal(false); return; }
        if (showLegalNoticeModal) { setShowLegalNoticeModal(false); return; }
        if (showDataPrivacySettingsModal) { setShowDataPrivacySettingsModal(false); return; }
        if (showEditorialCalendarModal) { setShowEditorialCalendarModal(false); return; }
        if (activeTab !== 'home' && viewMode === 'app' && !activeTab.startsWith('admin')) {
          handleCloseView();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab, handleCloseView, viewMode,
    showCGUModal, showPrivacyModal, showTOSModal, showCookiePolicyModal,
    showRefundModal, showLegalNoticeModal, showDataPrivacySettingsModal,
    showEditorialCalendarModal
  ]);

  // Fetch initial application session & data
  const refreshUserData = React.useCallback(async () => {
    try {
      const activeUserId = currentUser?.id || '';
      const activeSectorId = profile?.sectorId || '';
      const headers: Record<string, string> = {};
      if (activeUserId) {
        headers['x-user-id'] = activeUserId;
      }

      const [authRes, weeklyRes] = await Promise.all([
        safeFetchJson(`/api/auth/me${activeUserId ? `?userId=${activeUserId}` : ''}`, { headers }),
        safeFetchJson(`/api/content/weekly${activeUserId ? `?userId=${activeUserId}&sectorId=${activeSectorId}` : ''}`, { headers })
      ]);

      let effectiveSectorId = activeSectorId;
      if (authRes.success && authRes.data && authRes.data.user && authRes.data.user.id) {
        const nextUser = authRes.data.user;
        const nextProfile = authRes.data.profile;
        const nextSub = authRes.data.subscription;
        if (nextProfile?.sectorId) {
          effectiveSectorId = nextProfile.sectorId;
        }

        setCurrentUser(nextUser);
        if (nextProfile) setProfile(nextProfile);
        if (nextSub) setSubscription(nextSub);
        if (nextProfile) saveProfileOffline(nextProfile);

        // Keep local session updated
        if (viewMode === 'app') {
          saveUserSession({
            user: nextUser,
            profile: nextProfile,
            subscription: nextSub,
            viewMode: 'app',
            activeTab
          });
        }
      }

      if (weeklyRes.success && weeklyRes.data) {
        const rawAssignments: ContentAssignment[] = weeklyRes.data.assignments || [];
        // STRICT CLOISONNEMENT: Filter ideas strictly by the merchant's specific sectorId
        const sectorFiltered = effectiveSectorId
          ? rawAssignments.filter(a => a.idea && a.idea.sectorId === effectiveSectorId)
          : rawAssignments;

        setAssignments(sectorFiltered);
        saveAssignmentsOffline(sectorFiltered);
      }
    } catch (err) {
      console.warn('Network offline or error loading user data, loading from offline cache:', err);
      // Fallback to offline storage if network fails
      const cachedAssignments = loadAssignmentsOffline();
      const currentSector = profile?.sectorId;
      const sectorFilteredCached = currentSector
        ? cachedAssignments.filter(a => a.idea && a.idea.sectorId === currentSector)
        : cachedAssignments;
      if (sectorFilteredCached.length > 0) {
        setAssignments(sectorFilteredCached);
      }
      const cachedProfile = loadProfileOffline();
      if (cachedProfile) {
        setProfile(cachedProfile);
      }
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.id, profile?.sectorId, viewMode, activeTab]);

  // Flush queued offline actions on reconnection
  const flushOfflineQueue = React.useCallback(async () => {
    const queue = offlineStorage.getQueuedOfflineActions();
    if (queue.length === 0) return;

    for (const item of queue) {
      try {
        if (item.type === 'MARK_USED') {
          await fetch(`/api/content/${item.payload.ideaId}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item.payload)
          });
        } else if (item.type === 'SUBMIT_FEEDBACK') {
          await fetch(`/api/content/${item.payload.ideaId}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item.payload.data)
          });
        }
      } catch (e) {
        console.warn('Could not sync offline action item', item, e);
        return; // stop and retry next time
      }
    }
    offlineStorage.clearQueuedOfflineActions();
    refreshUserData();
  }, [refreshUserData]);

  React.useEffect(() => {
    refreshUserData();

    const handleOnline = () => {
      flushOfflineQueue();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [refreshUserData, flushOfflineQueue]);

  // Switch user (Super Admin impersonation)
  const handleSwitchUser = async (userId: string) => {
    setIsLoading(true);
    try {
      let adminToken = '';
      try {
        const stored = localStorage.getItem('sunupost_admin_session');
        if (stored) {
          adminToken = JSON.parse(stored).token || '';
        }
      } catch {}

      const json = await safeFetchJson('/api/auth/switch-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { 'Authorization': `Bearer ${adminToken}` } : {})
        },
        body: JSON.stringify({ userId })
      });
      if (json.success && json.data) {
        const nextUser = json.data.user;
        const nextProfile = json.data.profile;
        const nextSub = json.data.subscription;
        const nextTab = nextUser?.role === 'ADMIN' ? 'admin-overview' : 'home';

        setCurrentUser(nextUser);
        setProfile(nextProfile);
        setSubscription(nextSub);
        setViewMode('app');
        setActiveTab(nextTab);

        saveUserSession({
          user: nextUser,
          profile: nextProfile,
          subscription: nextSub,
          viewMode: 'app',
          activeTab: nextTab
        });

        // Reload weekly ideas for new user strictly filtered by their specific sectorId
        const targetSectorId = nextProfile?.sectorId || '';
        const weeklyRes = await safeFetchJson(`/api/content/weekly?userId=${nextUser.id}&sectorId=${targetSectorId}`, {
          headers: { 'x-user-id': nextUser.id }
        });
        if (weeklyRes.success && weeklyRes.data) {
          const rawAssignments: ContentAssignment[] = weeklyRes.data.assignments || [];
          const sectorFiltered = targetSectorId
            ? rawAssignments.filter(a => !a.idea?.sectorId || a.idea.sectorId === targetSectorId)
            : rawAssignments;
          setAssignments(sectorFiltered);
          saveAssignmentsOffline(sectorFiltered);
        }
      }
    } catch (err) {
      console.error('Error switching user:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Complete 6-step Registration
  const handleCompleteRegistration = async (userData: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    password?: string;
    businessName: string;
    sectorId: string;
    locationId: string;
    neighborhood: string;
    description: string;
    whatsappNumber: string;
    targetAudience: string;
    selectedPlanId?: string;
    commercialCode?: string;
  }) => {
    setIsLoading(true);
    try {
      const json = await safeFetchJson('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      if (json.success && json.data) {
        const nextUser = json.data.user;
        const nextProfile = json.data.profile;
        const nextSub = json.data.subscription;
        const isPaidPlan = Boolean(userData.selectedPlanId && userData.selectedPlanId !== 'plan_decouverte' && userData.selectedPlanId !== 'plan_gratuit_7j');

        setCurrentUser(nextUser);
        setProfile(nextProfile);
        setSubscription(nextSub);
        setViewMode('app');
        setActiveTab('home');

        if (typeof window !== 'undefined') {
          localStorage.setItem('sunupost_session_active', 'true');
          localStorage.removeItem('sunupost_session_token');
        }

        saveUserSession({
          user: nextUser,
          profile: nextProfile,
          subscription: nextSub,
          viewMode: 'app',
          activeTab: 'home'
        });

        // Save session credentials persistently on user's phone (without plaintext password)
        saveUserCredentials({
          identifier: userData.phone || userData.email,
          userId: nextUser.id,
          name: `${userData.firstName} ${userData.lastName}`.trim() || nextUser.name,
          businessName: userData.businessName,
          savedAt: Date.now()
        });

        // Fetch freshly tailored weekly ideas strictly filtered by sectorId
        const targetSectorId = nextProfile?.sectorId || userData.sectorId;
        const weeklyRes = await safeFetchJson(`/api/content/weekly?userId=${nextUser.id}&sectorId=${targetSectorId}`, {
          headers: { 'x-user-id': nextUser.id }
        });
        if (weeklyRes.success && weeklyRes.data) {
          const rawAssignments: ContentAssignment[] = weeklyRes.data.assignments || [];
          const sectorFiltered = targetSectorId
            ? rawAssignments.filter(a => !a.idea?.sectorId || a.idea.sectorId === targetSectorId)
            : rawAssignments;
          setAssignments(sectorFiltered);
          saveAssignmentsOffline(sectorFiltered);
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const errorMsg = json.error?.message || '';
        if (errorMsg.toLowerCase().includes('déjà') || errorMsg.toLowerCase().includes('existe')) {
          throw new Error(errorMsg);
        }
        // Fallback résilient en cas de délai réseau ou indisponibilité serveur
        const fallbackUser: User = {
          id: `usr_${Date.now()}`,
          email: userData.email,
          phone: userData.phone,
          name: `${userData.firstName} ${userData.lastName}`.trim(),
          firstName: userData.firstName,
          lastName: userData.lastName,
          role: 'ENTREPRENEUR',
          status: 'ACTIVE',
          createdAt: new Date().toISOString()
        };
        const fallbackProfile: BusinessProfile = {
          id: `prof_${Date.now()}`,
          userId: fallbackUser.id,
          businessName: userData.businessName,
          sectorId: userData.sectorId,
          whatsappNumber: userData.whatsappNumber || userData.phone,
          locationId: userData.locationId,
          neighborhood: userData.neighborhood,
          targetAudience: userData.targetAudience,
          tone: 'chaleureux',
          description: userData.description,
          preferredLanguage: 'mixte',
          keyOffers: ['Nouveautés de la semaine', 'Paiement Wave direct']
        };
        const fallbackSub: Subscription = {
          id: `sub_${Date.now()}`,
          userId: fallbackUser.id,
          planId: userData.selectedPlanId || 'plan_decouverte',
          status: 'TRIAL',
          startAt: new Date().toISOString(),
          endAt: new Date(Date.now() + 7 * 86400000).toISOString(),
          autoRenew: false
        };
        setCurrentUser(fallbackUser);
        setProfile(fallbackProfile);
        setSubscription(fallbackSub);
        setViewMode('app');
        setActiveTab('home');
        if (typeof window !== 'undefined') {
          localStorage.setItem('sunupost_session_active', 'true');
        }
        saveUserSession({
          user: fallbackUser,
          profile: fallbackProfile,
          subscription: fallbackSub,
          viewMode: 'app',
          activeTab: 'home'
        });
        saveUserCredentials({
          identifier: userData.phone || userData.email,
          userId: fallbackUser.id,
          name: fallbackUser.name,
          businessName: userData.businessName,
          savedAt: Date.now()
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      const errMsg = err?.message || '';
      if (err?.alreadyExists || errMsg.toLowerCase().includes('déjà') || errMsg.toLowerCase().includes('existe')) {
        throw err;
      }
      console.warn('Network registration fallback active:', err);
      // Fallback résilient en cas de coupure réseau pour ne jamais bloquer le nouveau commerçant
      const fallbackUser: User = {
        id: `usr_${Date.now()}`,
        email: userData.email,
        phone: userData.phone,
        name: `${userData.firstName} ${userData.lastName}`.trim(),
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: 'ENTREPRENEUR',
        status: 'ACTIVE',
        createdAt: new Date().toISOString()
      };
      const fallbackProfile: BusinessProfile = {
        id: `prof_${Date.now()}`,
        userId: fallbackUser.id,
        businessName: userData.businessName,
        sectorId: userData.sectorId,
        whatsappNumber: userData.whatsappNumber || userData.phone,
        locationId: userData.locationId,
        neighborhood: userData.neighborhood,
        targetAudience: userData.targetAudience,
        tone: 'chaleureux',
        description: userData.description,
        preferredLanguage: 'mixte',
        keyOffers: ['Nouveautés de la semaine', 'Paiement Wave direct']
      };
      const fallbackSub: Subscription = {
        id: `sub_${Date.now()}`,
        userId: fallbackUser.id,
        planId: userData.selectedPlanId || 'plan_decouverte',
        status: 'TRIAL',
        startAt: new Date().toISOString(),
        endAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        autoRenew: false
      };
      setCurrentUser(fallbackUser);
      setProfile(fallbackProfile);
      setSubscription(fallbackSub);
      setViewMode('app');
      setActiveTab('home');
      if (typeof window !== 'undefined') {
        localStorage.setItem('sunupost_session_active', 'true');
      }
      saveUserSession({
        user: fallbackUser,
        profile: fallbackProfile,
        subscription: fallbackSub,
        viewMode: 'app',
        activeTab: 'home'
      });
      saveUserCredentials({
        identifier: userData.phone || userData.email,
        userId: fallbackUser.id,
        name: fallbackUser.name,
        businessName: userData.businessName,
        savedAt: Date.now()
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsLoading(false);
    }
  };

  // Direct login from landing page (supports multi-device sessionData login)
  const handleDirectLogin = async (userId: string, sessionData?: any) => {
    // 1. Direct admin login
    if (userId === 'admin' || sessionData?.user?.role === 'ADMIN' || sessionData?.isAdmin) {
      const adminUser = sessionData?.user || INITIAL_USERS.find(u => u.role === 'ADMIN') || {
        id: 'usr_admin_01',
        email: 'mouhamadoualaminn@gmail.com',
        phone: '+221776064596',
        name: 'Mouhamadou Al Amine',
        role: 'ADMIN',
        status: 'ACTIVE'
      } as User;
      const adminToken = sessionData?.adminToken || sessionData?.token || ('admin_session_' + Date.now());
      const adminSession = {
        token: adminToken,
        role: 'SUPER_ADMIN',
        adminId: adminUser.id,
        adminName: adminUser.name,
        email: adminUser.email,
        user: adminUser
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('sunupost_admin_session', JSON.stringify(adminSession));
        localStorage.setItem('sunupost_session_active', 'true');
        window.location.hash = '#admin';
      }
      setCurrentUser(adminUser);
      setProfile(null);
      setSubscription(null);
      setViewMode('app');
      setActiveTab('admin');
      return;
    }

    // 2. Direct session provided from login response (enables logging in from any other phone/device)
    if (sessionData && sessionData.user) {
      const nextUser = sessionData.user;
      const nextProfile = sessionData.profile || null;
      const nextSub = sessionData.subscription || null;

      setCurrentUser(nextUser);
      setProfile(nextProfile);
      setSubscription(nextSub);
      setViewMode('app');
      setActiveTab('home');

      if (typeof window !== 'undefined') {
        localStorage.setItem('sunupost_session_active', 'true');
        localStorage.removeItem('sunupost_session_token');
      }

      saveUserSession({
        user: nextUser,
        profile: nextProfile,
        subscription: nextSub,
        viewMode: 'app',
        activeTab: 'home'
      });

      saveUserCredentials({
        identifier: nextUser.phone || nextUser.email || '',
        userId: nextUser.id,
        name: nextUser.name,
        businessName: nextProfile?.businessName,
        savedAt: Date.now()
      });
      return;
    }

    // 3. Check if user session already exists in localStorage on this device
    const saved = loadUserSession();
    if (saved && saved.user && saved.user.id === userId) {
      setCurrentUser(saved.user);
      setProfile(saved.profile);
      setSubscription(saved.subscription);
      setViewMode('app');
      setActiveTab('home');
      if (typeof window !== 'undefined') {
        localStorage.setItem('sunupost_session_active', 'true');
      }
      return;
    }

    // 4. Otherwise, check if an admin is authenticated to perform switch-user
    let adminToken = '';
    try {
      const stored = localStorage.getItem('sunupost_admin_session');
      if (stored) {
        adminToken = JSON.parse(stored).token || '';
      }
    } catch {}

    if (adminToken) {
      setIsLoading(true);
      try {
        const json = await safeFetchJson('/api/auth/switch-user', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
          },
          body: JSON.stringify({ userId })
        });
        if (json.success) {
          const nextUser = json.data.user;
          const nextProfile = json.data.profile;
          const nextSub = json.data.subscription;
          setCurrentUser(nextUser);
          setProfile(nextProfile);
          setSubscription(nextSub);
          setViewMode('app');
          setActiveTab('home');
          if (typeof window !== 'undefined') {
            localStorage.setItem('sunupost_session_active', 'true');
          }
          saveUserSession({
            user: nextUser,
            profile: nextProfile,
            subscription: nextSub,
            viewMode: 'app',
            activeTab: 'home'
          });
          return;
        }
      } catch (err) {
        console.error('Error switching user:', err);
      } finally {
        setIsLoading(false);
      }
    }

    // 5. Try fetching user directly from backend API for multi-device sync
    try {
      const json = await safeFetchJson(`/api/users/${userId}`);
      if (json.success && json.data) {
        const nextUser = json.data;
        setCurrentUser(nextUser);
        setViewMode('app');
        setActiveTab('home');
        if (typeof window !== 'undefined') {
          localStorage.setItem('sunupost_session_active', 'true');
        }
        return;
      }
    } catch {}

    setViewMode('landing');
  };

  // Logout handler: ALWAYS cleanly redirects to public landing view (home before registration)
  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearUserSession();
      if (typeof window !== 'undefined') {
        localStorage.removeItem('sunupost_session_active');
        localStorage.removeItem('sunupost_session_token');
        localStorage.removeItem('sunupost_admin_session');
        localStorage.removeItem('sunupost_user_session');
        localStorage.removeItem('sunupost_session_user');
        localStorage.removeItem('sunupost_session_view_mode');
        window.location.hash = '';
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', window.location.pathname);
        }
      }

      setCurrentUser(GUEST_VISITOR);
      setProfile(null);
      setSubscription(null);
      setViewMode('landing');
      setActiveTab('home');
      setIsLoading(false);
    }
  };

  // Track idea interaction
  const handleAction = async (ideaId: string, actionType: string, details?: string) => {
    // Optimistically update local assignments & offline cache
    setAssignments(prev => {
      const next = prev.map(a => {
        if (a.idea?.id === ideaId || a.id === ideaId) {
          const currentDelivery = a.deliveryStatus;
          let nextDelivery = currentDelivery;
          if (actionType === 'MARK_USED') {
            nextDelivery = 'USED';
          } else if (actionType === 'COPY_TEXT' || actionType === 'COPY_CTA') {
            if (currentDelivery !== 'USED') nextDelivery = 'COPIED';
          } else if (actionType === 'DOWNLOAD_IMAGE') {
            if (currentDelivery !== 'USED') nextDelivery = 'DOWNLOADED';
          }
          return {
            ...a,
            deliveryStatus: nextDelivery,
            status: nextDelivery,
            usedAt: actionType === 'MARK_USED' ? (a.usedAt || new Date().toISOString()) : a.usedAt,
            copiedAt: (actionType === 'COPY_TEXT' || actionType === 'COPY_CTA') ? (a.copiedAt || new Date().toISOString()) : a.copiedAt
          };
        }
        return a;
      });
      saveAssignmentsOffline(next as ContentAssignment[]);
      return next;
    });

    try {
      const activeUserId = currentUser?.id || '';
      await fetch(`/api/content/${ideaId}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(activeUserId ? { 'x-user-id': activeUserId } : {})
        },
        body: JSON.stringify({ actionType, details, userId: activeUserId })
      });
      // Refresh assignments if online
      const targetSectorId = profile?.sectorId || '';
      const weeklyRes = await safeFetchJson(`/api/content/weekly?userId=${activeUserId}&sectorId=${targetSectorId}`, {
        headers: activeUserId ? { 'x-user-id': activeUserId } : {}
      });
      if (weeklyRes.success && weeklyRes.data) {
        const rawAssignments: ContentAssignment[] = weeklyRes.data.assignments || [];
        const sectorFiltered = targetSectorId
          ? rawAssignments.filter(a => a.idea && a.idea.sectorId === targetSectorId)
          : rawAssignments;
        setAssignments(sectorFiltered);
        saveAssignmentsOffline(sectorFiltered);
      }
    } catch (err) {
      console.warn('Network offline, queuing action for auto-sync:', err);
      offlineStorage.queueOfflineAction('MARK_USED', { ideaId, actionType, details });
    }
  };

  // Submit Feedback on commercial results
  const handleFeedback = async (
    ideaId: string,
    data: { result: FeedbackResult; rating: number; comment?: string }
  ) => {
    // Optimistically update local assignment feedback
    setAssignments(prev => {
      const next = prev.map(a => {
        if (a.idea?.id === ideaId || a.id === ideaId) {
          return {
            ...a,
            status: 'USED' as const,
            feedback: {
              id: `fb_local_${Date.now()}`,
              assignmentId: a.id,
              result: data.result,
              rating: data.rating,
              comment: data.comment,
              submittedAt: new Date().toISOString(),
              createdAt: new Date().toISOString()
            }
          };
        }
        return a;
      });
      saveAssignmentsOffline(next as ContentAssignment[]);
      return next;
    });

    try {
      const activeUserId = currentUser?.id || '';
      await fetch(`/api/content/${ideaId}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(activeUserId ? { 'x-user-id': activeUserId } : {})
        },
        body: JSON.stringify({ ...data, userId: activeUserId })
      });
      // Refresh assignments
      const targetSectorId = profile?.sectorId || '';
      const weeklyRes = await safeFetchJson(`/api/content/weekly?userId=${activeUserId}&sectorId=${targetSectorId}`, {
        headers: activeUserId ? { 'x-user-id': activeUserId } : {}
      });
      if (weeklyRes.success && weeklyRes.data) {
        const rawAssignments: ContentAssignment[] = weeklyRes.data.assignments || [];
        const sectorFiltered = targetSectorId
          ? rawAssignments.filter(a => a.idea && a.idea.sectorId === targetSectorId)
          : rawAssignments;
        setAssignments(sectorFiltered);
        saveAssignmentsOffline(sectorFiltered);
      }
    } catch (err) {
      console.warn('Network offline, queuing feedback for auto-sync:', err);
      offlineStorage.queueOfflineAction('SUBMIT_FEEDBACK', { ideaId, data });
    }
  };

  // Save profile
  const handleSaveProfile = async (updatedData: Partial<BusinessProfile>) => {
    if (profile) {
      const optimistic = { ...profile, ...updatedData } as BusinessProfile;
      setProfile(optimistic);
      saveProfileOffline(optimistic);
    }
    try {
      const json = await safeFetchJson('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      if (json.success) {
        setProfile(json.data);
        saveProfileOffline(json.data);

        // If sector was changed, re-fetch content for the new sector immediately
        if (updatedData.sectorId && updatedData.sectorId !== profile?.sectorId) {
          const activeUserId = currentUser?.id || '';
          const weeklyRes = await safeFetchJson(`/api/content/weekly?userId=${activeUserId}&sectorId=${updatedData.sectorId}`, {
            headers: activeUserId ? { 'x-user-id': activeUserId } : {}
          });
          if (weeklyRes.success && weeklyRes.data) {
            const rawAssignments: ContentAssignment[] = weeklyRes.data.assignments || [];
            const sectorFiltered = rawAssignments.filter((a: ContentAssignment) => 
              !a.idea?.sectorId || a.idea.sectorId === updatedData.sectorId
            );
            setAssignments(sectorFiltered);
            saveAssignmentsOffline(sectorFiltered);
          }
        }
      }
    } catch (err) {
      console.warn('Saved profile locally while offline:', err);
    }
  };

  // Save Editorial Calendar Schedule
  const handleSaveEditorialSchedule = async (schedule: EditorialSchedule) => {
    try {
      const activeUserId = currentUser?.id || '';
      const json = await safeFetchJson('/api/profile/editorial-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(activeUserId ? { 'x-user-id': activeUserId } : {})
        },
        body: JSON.stringify(schedule)
      });
      if (json.success && profile) {
        const updatedProfile = { ...profile, editorialSchedule: json.data };
        setProfile(updatedProfile);
        saveProfileOffline(updatedProfile);
      }
    } catch (err) {
      console.warn('Erreur sauvegarde calendrier éditorial:', err);
      if (profile) {
        const updatedProfile = { ...profile, editorialSchedule: schedule };
        setProfile(updatedProfile);
        saveProfileOffline(updatedProfile);
      }
    }
  };

  // Contrôle d'accès strict : Seul un utilisateur commerçant inscrit et connecté (ou le Super Admin) peut accéder à la console applicative
  const isAuthenticatedMerchant = Boolean(
    currentUser &&
    currentUser.id &&
    currentUser.id !== 'usr_guest_visitor' &&
    currentUser.id !== 'usr_guest_demo' &&
    !currentUser.name?.toLowerCase().includes('invité') &&
    (currentUser.phone || currentUser.email) &&
    currentUser.role !== 'ADMIN'
  );

  const isAdminView = currentUser.role === 'ADMIN' || activeTab.startsWith('admin');

  // Si on est en mode landing, ou si le visiteur n'est ni commerçant connecté ni administrateur, renvoi strict à la vitrine d'accueil
  if (viewMode === 'landing' || (!isAdminView && !isAuthenticatedMerchant)) {
    return (
      <LandingView
        onCompleteRegistration={handleCompleteRegistration}
        onDirectLogin={handleDirectLogin}
      />
    );
  }

  // Écran d'authentification Super Administrateur dédié & 100% isolé (aucun menu ou profil commerçant affiché)
  if (activeTab === 'admin-auth') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-amber-500 selection:text-slate-950">
        <header className="w-full max-w-5xl mx-auto px-4 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <LogoSP size="sm" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm text-white tracking-tight">SunuPost Console</span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Super Administrateur
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Portail de supervision & gouvernance</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.location.hash = '';
              }
              setActiveTab('home');
              setViewMode('landing');
            }}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer border border-slate-700"
          >
            ← Retour à l'accueil public
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <AdminDashboard
            activeTab={activeTab}
            onNavigateTab={setActiveTab}
            onRefreshAll={refreshUserData}
            onLogout={handleLogout}
            onLoginSuccess={() => {
              const adminUser = INITIAL_USERS.find(u => u.role === 'ADMIN');
              if (adminUser) {
                setCurrentUser(adminUser);
              }
              setActiveTab('admin');
              if (typeof window !== 'undefined') {
                window.location.hash = '#admin';
              }
            }}
          />
        </main>

        <footer className="w-full max-w-5xl mx-auto px-4 py-4 text-center border-t border-slate-900 text-xs text-slate-500">
          SunuPost • Console de contrôle interne sécurisée
        </footer>
      </div>
    );
  }

  if (isAdminView) {
    return (
      <div className="min-h-screen w-full bg-[#f8fafc] text-slate-900 font-sans selection:bg-[#0B3D2E] selection:text-white">
        <AdminDashboard
          activeTab={activeTab}
          onNavigateTab={setActiveTab}
          onRefreshAll={refreshUserData}
          onLogout={handleLogout}
          onLoginSuccess={(session) => {
            const adminUser = INITIAL_USERS.find(u => u.role === 'ADMIN') || {
              id: session?.adminId || 'usr_admin_01',
              email: session?.email || 'mouhamadoualaminn@gmail.com',
              phone: '+221776064596',
              name: session?.adminName || 'Mouhamadou Al Amine',
              firstName: 'Mouhamadou',
              lastName: 'Al Amine',
              role: 'ADMIN',
              status: 'ACTIVE',
              createdAt: '2026-09-01T00:00:00Z'
            };
            setCurrentUser(adminUser);
            setActiveTab('admin');
            if (typeof window !== 'undefined') {
              window.location.hash = '#admin';
            }
          }}
        />
      </div>
    );
  }

  // Écran d'attente de validation par le Super Administrateur après paiement SASPay
  // Si le compte a été suspendu par l'administrateur, afficher l'écran dédié
  if (currentUser.role !== 'ADMIN' && currentUser.status === 'SUSPENDED') {
    return (
      <SuspendedAccountScreen
        currentUser={currentUser}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full bg-slate-50 text-slate-900 flex font-sans selection:bg-emerald-500 selection:text-white">
      {/* 1. Menu à gauche en mode ordinateur */}
      <AppSidebar
        currentUser={currentUser}
        profile={profile}
        subscription={subscription}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        onOpenEditorialCalendar={() => setShowEditorialCalendarModal(true)}
      />

      {/* 2. Zone de contenu principal */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* En-tête supérieur */}
        <Navbar
          currentUser={currentUser}
          profile={profile}
          subscription={subscription}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={handleLogout}
          onOpenEditorialCalendar={() => setShowEditorialCalendarModal(true)}
          onOpenMobileMenu={() => setShowMobileMenu(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pt-4 sm:pt-6 pb-24 md:pb-12 overflow-x-hidden">
          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-500 font-medium">Chargement...</p>
            </div>
          ) : (
            <>
              {/* Active Weekly Push Alert Banner */}
              <WeeklyNotificationBanner
                alert={activeWeeklyAlert}
                onDismiss={dismissWeeklyAlert}
                onNavigateToIdeas={() => setActiveTab('ideas')}
              />

              {/* Mode Pack Gratuit 7j & Validation Admin Banner */}
              {(subscription?.isGracePeriodActive || subscription?.paymentStatus === 'PENDING_ADMIN' || subscription?.status === 'PENDING_VALIDATION') && (
                <div className="mb-5 p-4 rounded-2xl bg-linear-to-r from-amber-500/10 via-emerald-500/10 to-teal-500/10 border border-amber-300 dark:border-amber-600/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs sm:text-sm text-slate-900">
                          ⚡ Souscription {subscription?.pendingPlanName || 'Pack Pro'} transmise • Pack Gratuit 7 jours actif
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full">
                          En attente validation admin
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1 max-w-2xl leading-relaxed">
                        Votre demande pour le <strong>{subscription?.pendingPlanName || 'Pack Pro'}</strong> est bien enregistrée. En attendant que l'administrateur valide votre paiement dans sa base de données, vous bénéficiez pleinement de votre <strong>pack gratuit de 7 jours</strong> pour booster vos ventes !
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <button
                      onClick={() => refreshUserData()}
                      className="text-xs font-semibold px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg shadow-2xs transition cursor-pointer flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                      Vérifier validation
                    </button>
                    <a
                      href={`https://wa.me/221776064596?text=${encodeURIComponent(
                        `Bonjour SunuPost, je consulte mon tableau de bord en attendant la validation définitive de mon paiement Wave (${subscription?.pendingPaymentRef || 'WAVE-SN'}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold px-3 py-1.5 bg-[#0B3D2E] hover:bg-[#082a20] text-white rounded-lg shadow-2xs transition flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                      Support
                    </a>
                  </div>
                </div>
              )}

              {/* Proactive J-2 & J-1 Upgrade to Pro Pack Reminder Banner */}
              {currentUser?.role !== 'ADMIN' &&
                subscription?.status === 'TRIAL' &&
                !subscription?.hasHadPaidSubscription &&
                (subscription?.trialDaysLeft === 1 || subscription?.trialDaysLeft === 2) &&
                activeTab !== 'subscription' && (
                  <div className={`mb-5 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs ${
                    subscription.trialDaysLeft === 1
                      ? 'bg-amber-50/90 border-amber-300 ring-2 ring-amber-400/40'
                      : 'bg-amber-50/70 border-amber-200'
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        subscription.trialDaysLeft === 1 ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {subscription.trialDaysLeft === 1 ? (
                          <Clock className="w-5 h-5 animate-pulse" />
                        ) : (
                          <AlertTriangle className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-black text-slate-900">
                            {subscription.trialDaysLeft === 1
                              ? '⏳ Dernier jour d’essai gratuit (J-1) !'
                              : '⚡ Plus que 2 jours d’essai gratuit (J-2) !'}
                          </h4>
                          <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 font-black text-[10px] uppercase">
                            {subscription.trialDaysLeft}j restant{subscription.trialDaysLeft > 1 ? 's' : ''}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 max-w-xl leading-relaxed">
                          {subscription.trialDaysLeft === 1
                            ? 'Votre période d\'essai se termine demain. Activez votre Pack Pro (4 900 FCFA/mois) dès maintenant pour garantir la réception continue de vos prompts et scripts de vente.'
                            : 'Anticipez l\'activation de votre Pack Pro pour ne perdre aucune opportunité commerciale et continuer à recevoir vos visuels de vente chaque semaine.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActiveTab('subscription')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-98"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                        <span>Passer au Pack Pro (4 900 F)</span>
                      </button>

                      <a
                        href={`https://wa.me/221776064596?text=${encodeURIComponent(
                          `Bonjour SunuPost ! Mon compte "${profile?.businessName || currentUser.name}" (${currentUser.phone}) est à J-${subscription.trialDaysLeft} d'essai. Voici ma capture d'écran / reçu de paiement pour activer le Pack Pro.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        title="Envoyer ma capture d'écran de paiement via WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="hidden sm:inline">Preuve WhatsApp</span>
                      </a>
                    </div>
                  </div>
                )}

              {/* =========================================================
                 MERCHANT CLIENT APPLICATION VIEWS
              ========================================================= */}
              <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <HomeView
                  currentUser={currentUser}
                  profile={profile}
                  subscription={subscription}
                  assignments={assignments}
                  onNavigateToTab={setActiveTab}
                  onAction={handleAction}
                  onOpenEditorialCalendar={() => setShowEditorialCalendarModal(true)}
                />
              </motion.div>
            )}

            {activeTab === 'ideas' && (
              <motion.div
                key="ideas"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <WeeklyIdeasView
                  assignments={assignments}
                  profile={profile}
                  plan={subscription?.plan || null}
                  onAction={handleAction}
                  onFeedback={handleFeedback}
                  onNavigateToSubscription={() => setActiveTab('subscription')}
                  onNavigateToCampaigns={() => setActiveTab('campaigns')}
                  onNavigateToClosingAds={() => setActiveTab('closing-ads')}
                  onOpenEditorialCalendar={() => setShowEditorialCalendarModal(true)}
                />
              </motion.div>
            )}

            {activeTab === 'closing-ads' && (
              <motion.div
                key="closing-ads"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <ClosingAssistantView
                  currentUser={currentUser}
                  profile={profile}
                  subscription={subscription}
                  onNavigateToTab={setActiveTab}
                  defaultSubTab="ads"
                />
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <HistoryView
                  assignments={assignments}
                  profile={profile}
                  onNavigateToTab={setActiveTab}
                  onFeedback={handleFeedback}
                />
              </motion.div>
            )}

            {activeTab === 'campaigns' && (
              <motion.div
                key="campaigns"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <CampaignsView
                  profile={profile}
                  onNavigateToIdeas={() => setActiveTab('ideas')}
                  onNavigateToSubscription={() => setActiveTab('subscription')}
                  onAction={handleAction}
                />
              </motion.div>
            )}

            {activeTab === 'closing' && (
              <motion.div
                key="closing"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <ClosingAssistantView
                  currentUser={currentUser}
                  profile={profile}
                  subscription={subscription}
                  onNavigateToTab={setActiveTab}
                />
              </motion.div>
            )}

            {activeTab === 'subscription' && (
              <motion.div
                key="subscription"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <SubscriptionView
                  currentUser={currentUser}
                  subscription={subscription}
                  onRefresh={refreshUserData}
                  onClose={handleCloseView}
                  onNavigateTab={(tab) => {
                    setActiveTab(tab);
                    if (typeof window !== 'undefined') {
                      window.location.hash = `#${tab}`;
                    }
                  }}
                />
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <ProfileView
                  profile={profile}
                  currentUser={currentUser}
                  subscription={subscription}
                  onSaveProfile={handleSaveProfile}
                  onRefreshSubscription={refreshUserData}
                  onOpenEditorialCalendar={() => setShowEditorialCalendarModal(true)}
                />
              </motion.div>
            )}

            {(activeTab === 'products' || activeTab === 'catalog') && (
              <motion.div
                key="catalog"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <ProductCatalogView
                  profile={profile}
                  onNavigateToTab={setActiveTab}
                />
              </motion.div>
            )}

            {/* Fallback to HomeView so screen is NEVER blank even if tab is unknown */}
            {!['home', 'ideas', 'closing-ads', 'closing', 'catalog', 'subscription', 'profile', 'history', 'campaigns', 'products'].includes(activeTab) && (
              <motion.div
                key="fallback-home"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <HomeView
                  currentUser={currentUser}
                  profile={profile}
                  subscription={subscription}
                  assignments={assignments}
                  onNavigateToTab={setActiveTab}
                  onAction={handleAction}
                  onSaveProfile={handleSaveProfile}
                  onRefresh={refreshUserData}
                />
              </motion.div>
            )}
          </AnimatePresence>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 px-4 sm:px-6 text-center text-xs text-slate-500 space-y-3 mt-auto">
        {currentUser.role !== 'ADMIN' && (
          <div className="max-w-md mx-auto mb-2">
            <PWAInstallBanner />
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 font-semibold text-slate-700 text-xs">
          <span>{currentUser.role === 'ADMIN' ? '🛡️ Console Super Admin SunuPost' : '🇸🇳 Assistant Éditorial & Commercial Sénégal'}</span>
          <span>•</span>
          <span>{currentUser.role === 'ADMIN' ? 'Plateforme de Pilotage Central' : 'Pensé pour les commerçants de Dakar, Thiès et Saint-Louis'}</span>
        </div>

        {/* Legal links row */}
        <div className="pt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            className="text-slate-600 hover:text-emerald-800 font-bold transition cursor-pointer"
          >
            Confidentialité (CDP)
          </button>
          <span className="text-slate-300">•</span>
          <button
            type="button"
            onClick={() => setShowTOSModal(true)}
            className="text-slate-600 hover:text-emerald-800 font-bold transition cursor-pointer"
          >
            Conditions Générales (CGU / CGV)
          </button>
          <span className="text-slate-300">•</span>
          <button
            type="button"
            onClick={() => setShowCookiePolicyModal(true)}
            className="text-slate-600 hover:text-emerald-800 font-bold transition cursor-pointer"
          >
            Politique Cookies
          </button>
          <span className="text-slate-300">•</span>
          <button
            type="button"
            onClick={() => setShowRefundModal(true)}
            className="text-slate-600 hover:text-emerald-800 font-bold transition cursor-pointer"
          >
            Remboursement
          </button>
          <span className="text-slate-300">•</span>
          <button
            type="button"
            onClick={() => setShowLegalNoticeModal(true)}
            className="text-slate-600 hover:text-emerald-800 font-bold transition cursor-pointer"
          >
            Mentions Légales
          </button>
          {currentUser.id && currentUser.id !== 'usr_guest_visitor' && (
            <>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={() => setShowDataPrivacySettingsModal(true)}
                className="text-emerald-700 hover:text-emerald-900 font-bold transition cursor-pointer flex items-center gap-1"
              >
                <span>⚙️ Mes Données & Droits CDP</span>
              </button>
            </>
          )}
        </div>
      </footer>
    </div>

    {/* 3. Navigation mobile en bas de page fixe */}
    <MobileBottomNav
      currentUser={currentUser}
      subscription={subscription}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onOpenMobileMenu={() => setShowMobileMenu(true)}
    />

    {/* Menu Mobile Complet (Mode Téléphone Portable) */}
    <MobileMenuDrawer
      isOpen={showMobileMenu}
      onClose={() => setShowMobileMenu(false)}
      currentUser={currentUser}
      profile={profile}
      subscription={subscription}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onLogout={handleLogout}
      onOpenEditorialCalendar={() => setShowEditorialCalendarModal(true)}
    />

    {/* Floating Elements & Engagement Features (Merchant only) */}
    <OfflineIndicator />
    <PWAUpdateToast />
    {currentUser.role !== 'ADMIN' && (
      <WhatsAppSupportButton businessName={profile?.businessName} />
    )}

    {/* Cookie Consent Banner (Loi 2008-12 CDP Compliant) */}
    <CookieConsentBanner
      onOpenCookiePolicy={() => setShowCookiePolicyModal(true)}
      onOpenPrivacyPolicy={() => setShowPrivacyModal(true)}
    />

    {/* Legal Modals Suite */}
    <PrivacyPolicyModal
      isOpen={showPrivacyModal}
      onClose={() => setShowPrivacyModal(false)}
    />

    <TermsOfServiceModal
      isOpen={showTOSModal}
      onClose={() => setShowTOSModal(false)}
      onOpenPrivacy={() => {
        setShowTOSModal(false);
        setShowPrivacyModal(true);
      }}
      onOpenRefund={() => {
        setShowTOSModal(false);
        setShowRefundModal(true);
      }}
    />

    <CookiePolicyModal
      isOpen={showCookiePolicyModal}
      onClose={() => setShowCookiePolicyModal(false)}
    />

    <RefundPolicyModal
      isOpen={showRefundModal}
      onClose={() => setShowRefundModal(false)}
      onOpenTerms={() => {
        setShowRefundModal(false);
        setShowTOSModal(true);
      }}
    />

    <LegalNoticeModal
      isOpen={showLegalNoticeModal}
      onClose={() => setShowLegalNoticeModal(false)}
    />

    <DataPrivacySettingsModal
      isOpen={showDataPrivacySettingsModal}
      onClose={() => setShowDataPrivacySettingsModal(false)}
      currentUser={currentUser}
      onLogout={handleLogout}
    />

    {/* CGU Terms Modal */}
    <CGUModal
      isOpen={showCGUModal}
      onClose={() => setShowCGUModal(false)}
    />

    {/* Commercial Editorial Calendar Modal */}
    <EditorialCalendarModal
      isOpen={showEditorialCalendarModal}
      onClose={() => setShowEditorialCalendarModal(false)}
      profile={profile}
      onSaveSchedule={handleSaveEditorialSchedule}
    />
  </div>
  );
}
