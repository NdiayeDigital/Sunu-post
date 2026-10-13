import { WeeklyNotificationConfig } from '../types';
export type { WeeklyNotificationConfig };

const STORAGE_KEY = 'sunupost_weekly_push_config';

export const DAYS_OF_WEEK = [
  { value: 1, label: 'Lundi', hint: 'Recommandé (démarrage de la semaine commerciale)' },
  { value: 2, label: 'Mardi', hint: 'Idéal pour relancer les commandes' },
  { value: 3, label: 'Mercredi', hint: 'Milieu de semaine' },
  { value: 4, label: 'Jeudi', hint: 'Préparation du week-end' },
  { value: 5, label: 'Vendredi', hint: 'Jour saint & grande affluence shopping' },
  { value: 6, label: 'Samedi', hint: 'Week-end actif' },
  { value: 0, label: 'Dimanche', hint: 'Planification anticipée du soir' }
];

export const SUGGESTED_TIMES = [
  { time: '08:00', label: '08h00 - Ouverture', hint: 'Avant l’arrivée des premiers clients' },
  { time: '08:30', label: '08h30 - Matinée (Recommandé)', hint: 'Heure optimale d’attention sur WhatsApp' },
  { time: '09:00', label: '09h00 - Début de journée', hint: 'Idéal avant la première tournée' },
  { time: '11:30', label: '11h30 - Pré-déjeuner', hint: 'Pic de consultation avant la pause' },
  { time: '18:00', label: '18h00 - Fin de journée', hint: 'Préparation des publications du lendemain' }
];

// Helper to get ISO week string e.g. "2026-W38"
export function getISOWeekString(d: Date = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${weekNo < 10 ? '0' : ''}${weekNo}`;
}

export function getDefaultWeeklyConfig(): WeeklyNotificationConfig {
  return {
    enabled: true,
    dayOfWeek: 1, // Lundi
    preferredTime: '08:30',
    soundEnabled: true,
    vibrateEnabled: true,
    autoOpenOnAlert: false,
    browserPushEnabled: typeof Notification !== 'undefined' && Notification.permission === 'granted',
    lastNotifiedWeek: undefined
  };
}

export function getWeeklyPushConfig(): WeeklyNotificationConfig {
  if (typeof window === 'undefined') return getDefaultWeeklyConfig();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultWeeklyConfig();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultWeeklyConfig(),
      ...parsed,
      browserPushEnabled: typeof Notification !== 'undefined' && Notification.permission === 'granted'
    };
  } catch {
    return getDefaultWeeklyConfig();
  }
}

export function saveWeeklyPushConfig(config: WeeklyNotificationConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    // Also sync to legacy storage for backward compatibility
    const existingReminder = localStorage.getItem('sunupost_reminder_settings');
    if (existingReminder) {
      try {
        const parsed = JSON.parse(existingReminder);
        parsed.weeklyReminderEnabled = config.enabled;
        parsed.weeklyReminderDay = config.dayOfWeek;
        parsed.weeklyReminderTime = config.preferredTime;
        parsed.weeklySoundEnabled = config.soundEnabled;
        parsed.lastWeeklyNotifiedWeek = config.lastNotifiedWeek;
        localStorage.setItem('sunupost_reminder_settings', JSON.stringify(parsed));
      } catch {}
    }
  } catch (err) {
    console.warn('[WeeklyPush] Failed to save config:', err);
  }
}

// Harmonic melodic chime for weekly ideas announcement
export function playWeeklyHarmonicChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const notes = [
      { freq: 523.25, time: 0.00, dur: 0.16 }, // C5
      { freq: 659.25, time: 0.12, dur: 0.18 }, // E5
      { freq: 783.99, time: 0.24, dur: 0.22 }, // G5
      { freq: 1046.50, time: 0.38, dur: 0.40 } // C6 (Bright finish)
    ];

    notes.forEach(note => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, ctx.currentTime + note.time);

      gain.gain.setValueAtTime(0.01, ctx.currentTime + note.time);
      gain.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + note.time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + note.time + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + note.time);
      osc.stop(ctx.currentTime + note.time + note.dur);
    });
  } catch {
    // AudioContext blocked or not allowed by policy
  }
}

// Helper to check Service Worker & Push Notification support in the user's browser
export function isServiceWorkerPushSupported(): {
  supported: boolean;
  hasServiceWorker: boolean;
  hasNotification: boolean;
  hasPushManager: boolean;
  hasPeriodicSync: boolean;
} {
  if (typeof window === 'undefined') {
    return { supported: false, hasServiceWorker: false, hasNotification: false, hasPushManager: false, hasPeriodicSync: false };
  }
  const hasServiceWorker = 'serviceWorker' in navigator;
  const hasNotification = 'Notification' in window;
  const hasPushManager = 'PushManager' in window;
  const hasPeriodicSync = hasServiceWorker && 'periodicSync' in ServiceWorkerRegistration.prototype;

  return {
    supported: hasServiceWorker && hasNotification,
    hasServiceWorker,
    hasNotification,
    hasPushManager,
    hasPeriodicSync
  };
}

// Ensures the SunuPost Service Worker (/sw.js) is properly registered and activated
export async function ensureServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    let registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      console.info('[WeeklyPush] Service worker registered with scope:', registration.scope);
    }
    await navigator.serviceWorker.ready;
    return registration;
  } catch (err) {
    console.warn('[WeeklyPush] Service worker registration error:', err);
    return null;
  }
}

// Comprehensive Push Permission Request through the Service Worker:
// 1. Registers/readies the Service Worker
// 2. Requests native Notification permission from the merchant
// 3. Registers Periodic Background Sync (if supported) for notifications when the app is closed
// 4. Synchronizes subscription with backend
// 5. Fires an immediate confirmation notification directly from the Service Worker
export async function requestPushPermissionViaServiceWorker(businessName: string = 'votre boutique'): Promise<{
  permission: NotificationPermission;
  serviceWorkerActive: boolean;
  success: boolean;
}> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return { permission: 'denied', serviceWorkerActive: false, success: false };
  }

  try {
    // 1. Ensure Service Worker is registered and active
    const registration = await ensureServiceWorkerRegistration();
    const serviceWorkerActive = Boolean(registration);

    // 2. Request user permission
    const permission = await Notification.requestPermission();
    const config = getWeeklyPushConfig();
    config.browserPushEnabled = permission === 'granted';
    config.serviceWorkerPushActive = permission === 'granted' && serviceWorkerActive;

    if (permission === 'granted') {
      // 3. Register Periodic Background Sync if supported (ensures background waking when app is closed)
      if (registration && 'periodicSync' in registration) {
        try {
          const status = await (navigator.permissions as any)?.query({ name: 'periodic-background-sync' });
          if (status?.state === 'granted') {
            await (registration as any).periodicSync.register('sunupost-weekly-ideas', {
              minInterval: 24 * 60 * 60 * 1000 // 24 hours
            });
            config.periodicSyncSupported = true;
            console.info('[WeeklyPush] Periodic Background Sync registered successfully.');
          }
        } catch (e) {
          console.info('[WeeklyPush] Periodic sync not granted or unsupported:', e);
        }
      }

      // 4. Sync push subscription with backend
      try {
        let endpoint: string | undefined;
        if (registration && registration.pushManager) {
          const sub = await registration.pushManager.getSubscription();
          if (sub) {
            endpoint = sub.endpoint;
            config.pushSubscriptionEndpoint = endpoint;
          }
        }

        fetch('/api/notifications/push-subscription', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            permission: 'granted',
            dayOfWeek: config.dayOfWeek,
            preferredTime: config.preferredTime,
            businessName,
            endpoint,
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : ''
          })
        }).catch(() => {});
      } catch {}

      // 5. Play harmonic chime for feedback
      if (config.soundEnabled) {
        playWeeklyHarmonicChime();
      }

      // 6. Send instant confirmation notification via Service Worker
      const dayLabel = DAYS_OF_WEEK.find(d => d.value === config.dayOfWeek)?.label || 'Lundi';
      if (registration && 'showNotification' in registration) {
        try {
          await registration.showNotification('🇸🇳 SunuPost : Notifications push activées !', {
            body: `Vos alertes sont prêtes pour chaque ${dayLabel} à ${config.preferredTime}. Vous recevrez vos nouvelles publications même lorsque l'application est fermée.`,
            icon: '/pwa-192x192.png',
            badge: '/icon.svg',
            tag: 'sunupost-sw-push-welcome',
            renotify: true,
            vibrate: [200, 100, 200, 100, 300],
            actions: [
              { action: 'explore', title: '👀 Voir les idées' },
              { action: 'later', title: 'Compris' }
            ],
            data: { url: '/#ideas' }
          } as any);
        } catch (swErr) {
          console.warn('[WeeklyPush] Welcome notification through SW fallback:', swErr);
        }
      }
    }

    saveWeeklyPushConfig(config);

    return {
      permission,
      serviceWorkerActive,
      success: permission === 'granted'
    };
  } catch (err) {
    console.warn('[WeeklyPush] Push permission via Service Worker failed:', err);
    return { permission: 'denied', serviceWorkerActive: false, success: false };
  }
}

// Request permission for Web Notifications (delegates to Service Worker handler)
export async function requestPushPermission(): Promise<NotificationPermission> {
  const res = await requestPushPermissionViaServiceWorker();
  return res.permission;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  tag?: string;
  url?: string;
  badge?: string;
  icon?: string;
  data?: any;
}

// Trigger local push notification via Service Worker or Notification constructor
export async function triggerLocalNotification(payload: PushNotificationPayload): Promise<boolean> {
  const iconUrl = payload.icon || '/pwa-192x192.png';
  const targetUrl = payload.url || '/#ideas';

  // 1. In-app custom event broadcast (ensures UI catches it in iframe or active tab)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('sunupost:weekly-push-notification', {
        detail: {
          title: payload.title,
          body: payload.body,
          url: targetUrl,
          timestamp: new Date().toISOString()
        }
      })
    );
  }

  // 2. Hardware vibration
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([200, 100, 200, 100, 300]);
    } catch {}
  }

  // 3. System Push Notification
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return false;
  }

  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    // Primary: Service Worker registration (critical for notifications when app is closed / in background)
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      if (registration && 'showNotification' in registration) {
        await registration.showNotification(payload.title, {
          body: payload.body,
          icon: iconUrl,
          badge: '/icon.svg',
          tag: payload.tag || 'sunupost-weekly-ideas',
          renotify: true,
          requireInteraction: false,
          actions: [
            { action: 'explore', title: '👀 Voir les idées' },
            { action: 'later', title: 'Plus tard' }
          ],
          data: {
            url: targetUrl,
            date: new Date().toISOString()
          }
        } as any);
        return true;
      }
    }

    // Fallback to standard Notification API
    const notif = new Notification(payload.title, {
      body: payload.body,
      icon: iconUrl,
      tag: payload.tag || 'sunupost-weekly-ideas'
    });

    notif.onclick = () => {
      window.focus();
      window.location.hash = 'ideas';
      notif.close();
    };

    return true;
  } catch (err) {
    console.warn('[WeeklyPush] Push notification could not be shown natively:', err);
    return false;
  }
}

// Fire a test notification
export async function testWeeklyNotification(
  config: WeeklyNotificationConfig,
  businessName: string = 'votre activité',
  ideasCount: number = 7
): Promise<{ success: boolean; nativeSent: boolean }> {
  if (config.soundEnabled) {
    playWeeklyHarmonicChime();
  }

  const dayLabel = DAYS_OF_WEEK.find(d => d.value === config.dayOfWeek)?.label || 'Lundi';
  const title = `🇸🇳 SunuPost : Nouvelles idées de la semaine prêtes !`;
  const body = `Vos ${ideasCount} publications calibrées pour ${businessName} sont disponibles (${dayLabel} à ${config.preferredTime}). Touchez pour planifier vos ventes !`;

  const nativeSent = await triggerLocalNotification({
    title,
    body,
    tag: 'sunupost-weekly-test',
    url: '/#ideas'
  });

  // Ping backend for activity log
  try {
    fetch('/api/notifications/test-weekly', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dayOfWeek: config.dayOfWeek,
        preferredTime: config.preferredTime,
        businessName
      })
    }).catch(() => {});
  } catch {}

  config.lastTestSentAt = new Date().toISOString();
  saveWeeklyPushConfig(config);

  return { success: true, nativeSent };
}

// Routine to check if weekly reminder should trigger
export function checkAndTriggerWeeklyReminder(
  businessName: string = 'votre boutique',
  ideasCount: number = 7
): boolean {
  const config = getWeeklyPushConfig();
  if (!config.enabled) return false;

  const now = new Date();
  const currentWeek = getISOWeekString(now);

  // Already notified for this calendar week?
  if (config.lastNotifiedWeek === currentWeek) {
    return false;
  }

  const currentDay = now.getDay(); // 0 = Sun, 1 = Mon...
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();

  const [targetH, targetM] = config.preferredTime.split(':').map(n => parseInt(n, 10) || 0);

  // Check if today matches configured day
  const isTargetDay = currentDay === config.dayOfWeek;
  const isPastTargetTime = currentHours > targetH || (currentHours === targetH && currentMinutes >= targetM);

  // Also catch up if user opens app later in the target week
  const isLaterDayInWeek = currentDay > config.dayOfWeek && config.dayOfWeek !== 0;

  if ((isTargetDay && isPastTargetTime) || isLaterDayInWeek) {
    if (config.soundEnabled) {
      playWeeklyHarmonicChime();
    }

    const dayLabel = DAYS_OF_WEEK.find(d => d.value === config.dayOfWeek)?.label || 'cette semaine';
    triggerLocalNotification({
      title: `🇸🇳 Nouvelles idées de publications prêtes !`,
      body: `Vos ${ideasCount} publications calibrées pour ${businessName} sont disponibles (${dayLabel}). Cliquez pour commencer à vendre sur WhatsApp.`,
      tag: `sunupost-weekly-${currentWeek}`,
      url: '/#ideas'
    });

    config.lastNotifiedWeek = currentWeek;
    saveWeeklyPushConfig(config);
    return true;
  }

  return false;
}
