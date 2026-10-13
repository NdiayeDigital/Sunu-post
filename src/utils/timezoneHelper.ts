import { useState, useEffect } from 'react';

/**
 * Senegal operates on GMT / UTC+0 all year round (Africa/Dakar).
 * This helper provides utilities to detect, format, and display dates and times
 * synchronized with the user's GMT / Dakar timezone.
 */

export interface UserGmtClock {
  timeString: string;       // e.g. "16:42"
  timeWithSeconds: string;  // e.g. "16:42:15"
  dateString: string;       // e.g. "Dimanche 27 Septembre 2026"
  shortDateString: string;  // e.g. "27/09/2026"
  gmtOffsetLabel: string;   // e.g. "GMT" or "GMT+0"
  fullLabel: string;        // e.g. "16:42 GMT (Dakar)"
  hours: number;
  minutes: number;
  timeZone: string;
}

/**
 * Returns current formatted GMT clock for the user
 */
export function getCurrentGmtClock(): UserGmtClock {
  const now = new Date();

  // Prefer Dakar/GMT or user device local time
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Dakar';

  // Format 24-hour time in French locale
  const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  const timeWithSecFormatter = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const shortDateFormatter = new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  // Calculate GMT offset
  const offsetMinutes = -now.getTimezoneOffset();
  const offsetHours = Math.floor(Math.abs(offsetMinutes) / 60);
  const offsetSign = offsetMinutes >= 0 ? '+' : '-';
  const gmtOffsetLabel = offsetMinutes === 0 ? 'GMT' : `GMT${offsetSign}${offsetHours}`;

  const timeString = timeFormatter.format(now);
  const timeWithSeconds = timeWithSecFormatter.format(now);
  const rawDateString = dateFormatter.format(now);
  const capitalizedDateString = rawDateString.charAt(0).toUpperCase() + rawDateString.slice(1);
  const shortDateString = shortDateFormatter.format(now);

  return {
    timeString,
    timeWithSeconds,
    dateString: capitalizedDateString,
    shortDateString,
    gmtOffsetLabel,
    fullLabel: `${timeString} ${gmtOffsetLabel} (Dakar)`,
    hours: now.getHours(),
    minutes: now.getMinutes(),
    timeZone
  };
}

/**
 * Formats any ISO string, date or timestamp to a clean user-friendly GMT date string
 * Example: "27/09/2026 à 16:42 GMT"
 */
export function formatGmtDate(
  dateValue: string | number | Date | null | undefined,
  options?: {
    showTime?: boolean;
    showSeconds?: boolean;
    withGmtBadge?: boolean;
    dateStyle?: 'short' | 'medium' | 'long';
  }
): string {
  if (!dateValue) return 'N/A';

  try {
    const date = typeof dateValue === 'string' || typeof dateValue === 'number'
      ? new Date(dateValue)
      : dateValue;

    if (isNaN(date.getTime())) return 'Date invalide';

    const showTime = options?.showTime ?? true;
    const withGmtBadge = options?.withGmtBadge ?? true;
    const dateStyle = options?.dateStyle ?? 'short';

    let datePart = '';
    if (dateStyle === 'long') {
      datePart = date.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      datePart = datePart.charAt(0).toUpperCase() + datePart.slice(1);
    } else if (dateStyle === 'medium') {
      datePart = date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } else {
      datePart = date.toLocaleDateString('fr-FR');
    }

    if (!showTime) {
      return datePart;
    }

    const timePart = date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      ...(options?.showSeconds ? { second: '2-digit' } : {})
    });

    const badge = withGmtBadge ? ' GMT' : '';
    return `${datePart} à ${timePart}${badge}`;
  } catch {
    return 'N/A';
  }
}

/**
 * React hook that provides an up-to-date GMT clock
 * Updates automatically every tickMs (defaults to 10 seconds)
 */
export function useUserGmtClock(tickMs: number = 10000): UserGmtClock {
  const [clock, setClock] = useState<UserGmtClock>(() => getCurrentGmtClock());

  useEffect(() => {
    // Initial sync
    setClock(getCurrentGmtClock());

    const interval = setInterval(() => {
      setClock(getCurrentGmtClock());
    }, tickMs);

    return () => clearInterval(interval);
  }, [tickMs]);

  return clock;
}
