import { ContentAssignment, ProductItem, ReminderSettings, BusinessProfile, ContentIdea, User, Subscription, Prospect } from '../types';

/**
 * Storage keys for SunuPost Offline Local Storage & User Session
 */
const STORAGE_KEYS = {
  ASSIGNMENTS: 'sunupost_cached_assignments',
  HISTORY_ARCHIVE: 'sunupost_cached_history_archive',
  CUSTOM_TEXTS: 'sunupost_cached_custom_texts',
  PRODUCTS: 'sunupost_cached_products',
  PROFILE: 'sunupost_cached_profile',
  CLOSING_SCRIPTS: 'sunupost_cached_closing_scripts',
  PROSPECTS: 'sunupost_cached_prospects',
  REMINDER_SETTINGS: 'sunupost_reminder_settings',
  COPIED_HISTORY: 'sunupost_copied_history',
  OFFLINE_QUEUE: 'sunupost_offline_action_queue',
  LAST_SYNC: 'sunupost_last_sync_timestamp',
  // User Authentication & Session Persistence Keys
  SESSION_USER: 'sunupost_session_user',
  SESSION_PROFILE: 'sunupost_session_profile',
  SESSION_SUBSCRIPTION: 'sunupost_session_subscription',
  SESSION_VIEW_MODE: 'sunupost_session_view_mode',
  SESSION_ACTIVE_TAB: 'sunupost_session_active_tab',
  SESSION_AUTH_TIMESTAMP: 'sunupost_session_timestamp',
  SESSION_CREDENTIALS: 'sunupost_saved_credentials'
};

export interface CachedCustomText {
  id: string;
  title: string;
  body: string;
  objective?: string;
  callToAction?: string;
  hashtags?: string[];
  createdAt: string;
  source?: 'generator' | 'closing' | 'story' | 'manual';
}

export interface OfflineActionQueueItem {
  id: string;
  type: 'MARK_USED' | 'SUBMIT_FEEDBACK' | 'SAVE_PRODUCT' | 'DELETE_PRODUCT' | 'CUSTOM';
  payload: any;
  timestamp: number;
}

export interface StorageMetrics {
  assignmentsCount: number;
  productsCount: number;
  customTextsCount: number;
  copiedCount: number;
  pendingActionsCount: number;
  lastSavedDate: string | null;
  estimatedStorageKb: number;
  isAvailable: boolean;
}

// In-Memory Fallback store if localStorage is blocked (Private browsing / Quota exceeded)
const memoryFallback = new Map<string, string>();

/**
 * Safe local storage accessor with fallback to in-memory store
 */
function safeGetItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch (e) {
    console.warn(`[OfflineStorage] Read error for key "${key}", using memory fallback.`, e);
  }
  return memoryFallback.get(key) || null;
}

function safeSetItem(key: string, value: string): boolean {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      // Also update memory fallback
      memoryFallback.set(key, value);
      return true;
    }
  } catch (e) {
    console.warn(`[OfflineStorage] Write error for key "${key}", falling back to memory store.`, e);
    // If quota exceeded, attempt to prune old copied history
    try {
      if (window.localStorage && key !== STORAGE_KEYS.COPIED_HISTORY) {
        window.localStorage.removeItem(STORAGE_KEYS.COPIED_HISTORY);
        window.localStorage.setItem(key, value);
        return true;
      }
    } catch {
      // Ignored
    }
  }
  memoryFallback.set(key, value);
  return false;
}

function safeRemoveItem(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch (e) {
    console.warn(`[OfflineStorage] Remove error for key "${key}"`, e);
  }
  memoryFallback.delete(key);
}

/**
 * Enhanced Offline Storage Engine for SunuPost
 */
export const offlineStorage = {
  // ==========================================
  // 1. Assignments & Weekly Content Ideas
  // ==========================================
  saveAssignments(assignments: ContentAssignment[]): void {
    if (!Array.isArray(assignments)) return;
    safeSetItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
    safeSetItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());

    // Also auto-archive into history archive to ensure merchant never loses past ideas
    this.appendHistoryArchive(assignments);
  },

  getAssignments(): ContentAssignment[] {
    const raw = safeGetItem(STORAGE_KEYS.ASSIGNMENTS);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('[OfflineStorage] Error parsing assignments cache', e);
      return [];
    }
  },

  upsertAssignment(assignment: ContentAssignment): void {
    const list = this.getAssignments();
    const index = list.findIndex(a => a.id === assignment.id);
    if (index >= 0) {
      list[index] = { ...list[index], ...assignment };
    } else {
      list.push(assignment);
    }
    this.saveAssignments(list);
  },

  // ==========================================
  // 2. History & Archive of Generated Ideas
  // ==========================================
  appendHistoryArchive(assignments: ContentAssignment[]): void {
    try {
      const existing = this.getHistoryArchive();
      const existingIds = new Set(existing.map(a => a.id));
      const newItems = assignments.filter(a => !existingIds.has(a.id));
      if (newItems.length > 0) {
        const merged = [...newItems, ...existing].slice(0, 100); // keep up to 100 recent items
        safeSetItem(STORAGE_KEYS.HISTORY_ARCHIVE, JSON.stringify(merged));
      }
    } catch (e) {
      console.warn('[OfflineStorage] Failed to update history archive', e);
    }
  },

  getHistoryArchive(): ContentAssignment[] {
    const raw = safeGetItem(STORAGE_KEYS.HISTORY_ARCHIVE);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  // ==========================================
  // 3. Custom Generated Texts & Flash Promos
  // ==========================================
  saveCustomText(item: Omit<CachedCustomText, 'id' | 'createdAt'> & { id?: string }): CachedCustomText {
    const customTexts = this.getCustomTexts();
    const newEntry: CachedCustomText = {
      id: item.id || `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: item.title,
      body: item.body,
      objective: item.objective,
      callToAction: item.callToAction,
      hashtags: item.hashtags || [],
      createdAt: new Date().toISOString(),
      source: item.source || 'generator'
    };

    const updated = [newEntry, ...customTexts.filter(c => c.id !== newEntry.id)].slice(0, 50);
    safeSetItem(STORAGE_KEYS.CUSTOM_TEXTS, JSON.stringify(updated));
    return newEntry;
  },

  getCustomTexts(): CachedCustomText[] {
    const raw = safeGetItem(STORAGE_KEYS.CUSTOM_TEXTS);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  deleteCustomText(id: string): void {
    const list = this.getCustomTexts().filter(item => item.id !== id);
    safeSetItem(STORAGE_KEYS.CUSTOM_TEXTS, JSON.stringify(list));
  },

  // ==========================================
  // 4. Products & Catalog
  // ==========================================
  saveProducts(products: ProductItem[]): void {
    if (!Array.isArray(products)) return;
    safeSetItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  getProducts(): ProductItem[] {
    const raw = safeGetItem(STORAGE_KEYS.PRODUCTS);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  upsertProduct(product: ProductItem): void {
    const list = this.getProducts();
    const index = list.findIndex(p => p.id === product.id);
    if (index >= 0) {
      list[index] = product;
    } else {
      list.unshift(product);
    }
    this.saveProducts(list);
  },

  deleteProduct(productId: string): void {
    const list = this.getProducts().filter(p => p.id !== productId);
    this.saveProducts(list);
  },

  // ==========================================
  // 4b. Prospects & Closing CRM
  // ==========================================
  saveProspects(prospects: Prospect[]): void {
    if (!Array.isArray(prospects)) return;
    safeSetItem(STORAGE_KEYS.PROSPECTS, JSON.stringify(prospects));
  },

  getProspects(): Prospect[] {
    const raw = safeGetItem(STORAGE_KEYS.PROSPECTS);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  upsertProspect(prospect: Prospect): void {
    const list = this.getProspects();
    const index = list.findIndex(p => p.id === prospect.id);
    if (index >= 0) {
      list[index] = prospect;
    } else {
      list.unshift(prospect);
    }
    this.saveProspects(list);
  },

  deleteProspect(prospectId: string): void {
    const list = this.getProspects().filter(p => p.id !== prospectId);
    this.saveProspects(list);
  },

  // ==========================================
  // 5. Business Profile Cache
  // ==========================================
  saveProfile(profile: BusinessProfile): void {
    if (!profile) return;
    safeSetItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  },

  getProfile(): BusinessProfile | null {
    const raw = safeGetItem(STORAGE_KEYS.PROFILE);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  // ==========================================
  // 6. Copied Text History (Zero-Loss Clipboard)
  // ==========================================
  recordCopiedText(item: { ideaId?: string; title: string; text: string; channel?: string }): void {
    try {
      const history = this.getCopiedHistory();
      const newRecord = {
        id: `copied_${Date.now()}`,
        ideaId: item.ideaId || 'custom',
        title: item.title,
        text: item.text,
        channel: item.channel || 'WhatsApp Statut',
        copiedAt: new Date().toISOString()
      };
      // Keep last 30 copied items
      const updated = [newRecord, ...history.filter(h => h.text !== item.text)].slice(0, 30);
      safeSetItem(STORAGE_KEYS.COPIED_HISTORY, JSON.stringify(updated));
    } catch (e) {
      console.warn('[OfflineStorage] Error logging copied text', e);
    }
  },

  getCopiedHistory(): Array<{ id: string; ideaId: string; title: string; text: string; channel: string; copiedAt: string }> {
    const raw = safeGetItem(STORAGE_KEYS.COPIED_HISTORY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  // ==========================================
  // 7. Reminder Settings & Streaks
  // ==========================================
  saveReminderSettings(settings: ReminderSettings): void {
    safeSetItem(STORAGE_KEYS.REMINDER_SETTINGS, JSON.stringify(settings));
  },

  getReminderSettings(): ReminderSettings {
    const raw = safeGetItem(STORAGE_KEYS.REMINDER_SETTINGS);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // use default
      }
    }
    return {
      enabled: true,
      preferredTime: '12:30',
      daysOfWeek: [1, 2, 3, 4, 5, 6], // Mon-Sat
      browserPushEnabled: false,
      whatsappReminderEnabled: true,
      streakDays: 0,
      lastNotifiedDate: undefined
    };
  },

  incrementStreak(): number {
    const settings = this.getReminderSettings();
    const today = new Date().toISOString().split('T')[0];
    if (settings.lastNotifiedDate !== today) {
      settings.streakDays = (settings.streakDays || 0) + 1;
      settings.lastNotifiedDate = today;
      this.saveReminderSettings(settings);
    }
    return settings.streakDays || 1;
  },

  // ==========================================
  // 8. Offline Action Queue (Re-sync upon reconnection)
  // ==========================================
  queueOfflineAction(type: OfflineActionQueueItem['type'], payload: any): void {
    try {
      const queue = this.getQueuedOfflineActions();
      const item: OfflineActionQueueItem = {
        id: `action_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type,
        payload,
        timestamp: Date.now()
      };
      queue.push(item);
      safeSetItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
    } catch (e) {
      console.warn('[OfflineStorage] Failed to queue offline action', e);
    }
  },

  getQueuedOfflineActions(): OfflineActionQueueItem[] {
    const raw = safeGetItem(STORAGE_KEYS.OFFLINE_QUEUE);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  clearQueuedOfflineActions(): void {
    safeRemoveItem(STORAGE_KEYS.OFFLINE_QUEUE);
  },

  // ==========================================
  // 9. Diagnostics & Storage Metrics
  // ==========================================
  getMetrics(): StorageMetrics {
    const assignments = this.getAssignments();
    const products = this.getProducts();
    const customTexts = this.getCustomTexts();
    const copied = this.getCopiedHistory();
    const queue = this.getQueuedOfflineActions();
    const lastSync = safeGetItem(STORAGE_KEYS.LAST_SYNC);

    let totalChars = 0;
    try {
      Object.values(STORAGE_KEYS).forEach(k => {
        const item = safeGetItem(k);
        if (item) totalChars += item.length;
      });
    } catch {
      // Ignored
    }

    return {
      assignmentsCount: assignments.length,
      productsCount: products.length,
      customTextsCount: customTexts.length,
      copiedCount: copied.length,
      pendingActionsCount: queue.length,
      lastSavedDate: lastSync,
      estimatedStorageKb: Math.round((totalChars * 2) / 1024),
      isAvailable: typeof window !== 'undefined' && !!window.localStorage
    };
  },

  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach(k => safeRemoveItem(k));
    memoryFallback.clear();
  }
};

// Convenient named exports for direct usage
export const saveAssignmentsOffline = (assignments: ContentAssignment[]) => offlineStorage.saveAssignments(assignments);
export const loadAssignmentsOffline = (): ContentAssignment[] => offlineStorage.getAssignments();
export const saveProfileOffline = (profile: BusinessProfile) => offlineStorage.saveProfile(profile);
export const loadProfileOffline = (): BusinessProfile | null => offlineStorage.getProfile();
export const recordCopiedTextOffline = (item: { ideaId?: string; title: string; text: string; channel?: string }) => offlineStorage.recordCopiedText(item);
export const getOfflineMetrics = () => offlineStorage.getMetrics();

/**
 * Persist user login session data to localStorage
 * Guarantees that refreshing the page preserves the logged-in state and merchant workspace
 */
export interface UserSessionData {
  user: User;
  profile?: BusinessProfile | null;
  subscription?: Subscription | null;
  viewMode?: 'landing' | 'app';
  activeTab?: string;
}

export function saveUserSession(data: UserSessionData): void {
  try {
    if (data.user) {
      safeSetItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(data.user));
    }
    if (data.profile !== undefined) {
      safeSetItem(STORAGE_KEYS.SESSION_PROFILE, data.profile ? JSON.stringify(data.profile) : '');
    }
    if (data.subscription !== undefined) {
      safeSetItem(STORAGE_KEYS.SESSION_SUBSCRIPTION, data.subscription ? JSON.stringify(data.subscription) : '');
    }
    if (data.viewMode) {
      safeSetItem(STORAGE_KEYS.SESSION_VIEW_MODE, data.viewMode);
    }
    if (data.activeTab) {
      safeSetItem(STORAGE_KEYS.SESSION_ACTIVE_TAB, data.activeTab);
    }
    safeSetItem(STORAGE_KEYS.SESSION_AUTH_TIMESTAMP, Date.now().toString());
  } catch (err) {
    console.warn('[OfflineStorage] Error saving user session:', err);
  }
}

export function loadUserSession(): {
  user: User | null;
  profile: BusinessProfile | null;
  subscription: Subscription | null;
  viewMode: 'landing' | 'app' | null;
  activeTab: string | null;
} {
  try {
    const rawUser = safeGetItem(STORAGE_KEYS.SESSION_USER);
    const rawProfile = safeGetItem(STORAGE_KEYS.SESSION_PROFILE);
    const rawSubscription = safeGetItem(STORAGE_KEYS.SESSION_SUBSCRIPTION);
    const rawViewMode = safeGetItem(STORAGE_KEYS.SESSION_VIEW_MODE) as 'landing' | 'app' | null;
    const rawActiveTab = safeGetItem(STORAGE_KEYS.SESSION_ACTIVE_TAB);

    let user: User | null = null;
    if (rawUser) {
      try {
        user = JSON.parse(rawUser);
        if (!user || typeof user !== 'object' || !user.id) {
          user = null;
        } else if (user.id === 'usr_guest_demo') {
          user = null;
          clearUserSession();
          if (typeof window !== 'undefined') {
            localStorage.removeItem('sunupost_session_active');
          }
        }
      } catch {
        user = null;
      }
    }

    let profile: BusinessProfile | null = null;
    if (rawProfile) {
      try {
        profile = JSON.parse(rawProfile);
        if (!profile || typeof profile !== 'object' || !profile.userId) {
          profile = null;
        }
      } catch {
        profile = null;
      }
    }

    let subscription: Subscription | null = null;
    if (rawSubscription) {
      try {
        subscription = JSON.parse(rawSubscription);
        if (!subscription || typeof subscription !== 'object' || !subscription.id) {
          subscription = null;
        }
      } catch {
        subscription = null;
      }
    }

    return {
      user,
      profile,
      subscription,
      viewMode: rawViewMode,
      activeTab: rawActiveTab
    };
  } catch (err) {
    console.warn('[OfflineStorage] Error loading user session:', err);
    return {
      user: null,
      profile: null,
      subscription: null,
      viewMode: null,
      activeTab: null
    };
  }
}

export function clearUserSession(): void {
  safeRemoveItem(STORAGE_KEYS.SESSION_USER);
  safeRemoveItem(STORAGE_KEYS.SESSION_PROFILE);
  safeRemoveItem(STORAGE_KEYS.SESSION_SUBSCRIPTION);
  safeRemoveItem(STORAGE_KEYS.SESSION_VIEW_MODE);
  safeRemoveItem(STORAGE_KEYS.SESSION_ACTIVE_TAB);
  safeRemoveItem(STORAGE_KEYS.SESSION_AUTH_TIMESTAMP);
  // Also clear legacy admin key if any
  safeRemoveItem('sunupost_admin_session');
  safeRemoveItem('sunupost_user');
}

export interface SavedCredentials {
  identifier: string;
  sessionToken?: string;
  userId?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  businessName?: string;
  savedAt: number;
}

export function saveUserCredentials(creds: SavedCredentials): void {
  try {
    // Sanitize: never store plaintext passwords
    const sanitized: SavedCredentials = {
      identifier: creds.identifier,
      sessionToken: creds.sessionToken,
      userId: creds.userId,
      name: creds.name,
      firstName: creds.firstName,
      lastName: creds.lastName,
      businessName: creds.businessName,
      savedAt: creds.savedAt || Date.now()
    };
    safeSetItem(STORAGE_KEYS.SESSION_CREDENTIALS, JSON.stringify(sanitized));
  } catch (e) {
    console.warn('[OfflineStorage] Error saving credentials', e);
  }
}

export function getSavedCredentials(): SavedCredentials | null {
  try {
    const raw = safeGetItem(STORAGE_KEYS.SESSION_CREDENTIALS);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Strip password field if legacy storage had one
    if (parsed && 'password' in parsed) {
      delete parsed.password;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearUserCredentials(): void {
  safeRemoveItem(STORAGE_KEYS.SESSION_CREDENTIALS);
}

export function isUserSessionActive(): boolean {
  const session = loadUserSession();
  return !!session.user && session.viewMode === 'app';
}

