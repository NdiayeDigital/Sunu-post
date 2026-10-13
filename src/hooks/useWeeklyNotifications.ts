import { useState, useEffect, useCallback } from 'react';
import {
  WeeklyNotificationConfig,
  getWeeklyPushConfig,
  checkAndTriggerWeeklyReminder
} from '../utils/weeklyNotificationManager';
import { BusinessProfile } from '../types';

export interface InAppNotificationAlert {
  title: string;
  body: string;
  url: string;
  timestamp: string;
}

export function useWeeklyNotifications(profile: BusinessProfile | null, totalIdeas: number = 7) {
  const [config, setConfig] = useState<WeeklyNotificationConfig>(() => getWeeklyPushConfig());
  const [activeAlert, setActiveAlert] = useState<InAppNotificationAlert | null>(null);

  const reloadConfig = useCallback(() => {
    setConfig(getWeeklyPushConfig());
  }, []);

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  // Listen for local push event (either triggered by manager or test)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePushEvent = (e: Event) => {
      const customEvent = e as CustomEvent<InAppNotificationAlert>;
      if (customEvent.detail) {
        setActiveAlert(customEvent.detail);
      }
    };

    window.addEventListener('sunupost:weekly-push-notification', handlePushEvent);
    return () => {
      window.removeEventListener('sunupost:weekly-push-notification', handlePushEvent);
    };
  }, []);

  // Check on mount and every minute if weekly reminder is due
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkDue = () => {
      const businessName = profile?.businessName || 'votre activité';
      checkAndTriggerWeeklyReminder(businessName, totalIdeas);
    };

    // Initial check after 2 seconds to not block startup
    const initTimer = setTimeout(checkDue, 2000);

    // Periodic check every 60 seconds
    const interval = setInterval(checkDue, 60000);

    // Also check when tab becomes visible again
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkDue();
        reloadConfig();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [profile?.businessName, totalIdeas, reloadConfig]);

  return {
    config,
    reloadConfig,
    activeAlert,
    dismissAlert
  };
}
