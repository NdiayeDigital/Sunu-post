import type { EditorialSchedule, EditorialCalendarSlot, DayOfWeek, ContentAssignment } from '../types.ts';

export const SENEGAL_DAYS: { dayOfWeek: DayOfWeek; dayNumber: number; dayNameFr: string }[] = [
  { dayOfWeek: 'lundi', dayNumber: 1, dayNameFr: 'Lundi' },
  { dayOfWeek: 'mardi', dayNumber: 2, dayNameFr: 'Mardi' },
  { dayOfWeek: 'mercredi', dayNumber: 3, dayNameFr: 'Mercredi' },
  { dayOfWeek: 'jeudi', dayNumber: 4, dayNameFr: 'Jeudi' },
  { dayOfWeek: 'vendredi', dayNumber: 5, dayNameFr: 'Vendredi' },
  { dayOfWeek: 'samedi', dayNumber: 6, dayNameFr: 'Samedi' },
  { dayOfWeek: 'dimanche', dayNumber: 7, dayNameFr: 'Dimanche' }
];

export const PEAK_HOURS_SENEGAL = [
  { time: '08:30', label: 'Matinée Réveil (08h30)', desc: 'Premier réflexe sur WhatsApp avant de démarrer' },
  { time: '12:45', label: 'Pause Déjeuner (12h45)', desc: 'Pic d’engagement mobile à Dakar et régions' },
  { time: '17:30', label: 'Descente du Travail (17h30)', desc: 'Consultation pendant les trajets et transports' },
  { time: '20:45', label: 'Soirée au Calme (20h45)', desc: 'Achats réfléchis et échanges directs sur WhatsApp' }
];

export function getDefaultScheduleForSector(
  sectorId: string = 'sec_mode',
  userId: string = '',
  businessName: string = 'Notre Boutique'
): EditorialSchedule {
  let slots: EditorialCalendarSlot[] = [];

  switch (sectorId) {
    case 'sec_restaurant':
    case 'sec_resto':
      slots = [
        {
          id: 'slot_1',
          dayOfWeek: 'lundi',
          dayNumber: 1,
          dayNameFr: 'Lundi',
          timeSlot: '11:00',
          peakHourLabel: 'Avant Déjeuner',
          theme: 'Menu de la Semaine & Commandes Express',
          objective: 'vente_directe',
          objectiveLabel: 'Commandes du midi',
          channels: ['whatsapp', 'instagram'],
          enabled: true,
          notes: 'Prendre les réservations de plats avant 11h30'
        },
        {
          id: 'slot_2',
          dayOfWeek: 'mardi',
          dayNumber: 2,
          dayNameFr: 'Mardi',
          timeSlot: '11:15',
          peakHourLabel: 'Avant Déjeuner',
          theme: 'Plat du Jour Spécial & Fraîcheur Marché',
          objective: 'vente_directe',
          objectiveLabel: 'Vente directe',
          channels: ['whatsapp'],
          enabled: false
        },
        {
          id: 'slot_3',
          dayOfWeek: 'mercredi',
          dayNumber: 3,
          dayNameFr: 'Mercredi',
          timeSlot: '11:30',
          peakHourLabel: 'Avant Déjeuner',
          theme: 'Grillades & Saveurs Locales au Feu de Bois',
          objective: 'engagement',
          objectiveLabel: 'Engagement gourmand',
          channels: ['whatsapp', 'tiktok'],
          enabled: true,
          notes: 'Vidéo courte de la cuisson pour susciter l’envie'
        },
        {
          id: 'slot_4',
          dayOfWeek: 'jeudi',
          dayNumber: 4,
          dayNameFr: 'Jeudi',
          timeSlot: '12:00',
          peakHourLabel: 'Pause Déjeuner',
          theme: 'Desserts, Jus Locaux Bissap & Bouye',
          objective: 'fidelisation',
          objectiveLabel: 'Fidélisation',
          channels: ['whatsapp'],
          enabled: false
        },
        {
          id: 'slot_5',
          dayOfWeek: 'vendredi',
          dayNumber: 5,
          dayNameFr: 'Vendredi',
          timeSlot: '10:45',
          peakHourLabel: 'Grand Al Jumaa',
          theme: 'Spécial Al Jumaa : Thiéboudienne Penda Mbaye & Yassa Prestige',
          objective: 'urgence_promo',
          objectiveLabel: 'Temps fort vendredi',
          channels: ['whatsapp', 'facebook', 'instagram'],
          enabled: true,
          notes: 'Incontournable au Sénégal : publier impérativement avant la grande prière'
        },
        {
          id: 'slot_6',
          dayOfWeek: 'samedi',
          dayNumber: 6,
          dayNameFr: 'Samedi',
          timeSlot: '18:00',
          peakHourLabel: 'Soirée Week-end',
          theme: 'Pack Famille & Dîner Gourmand à Emporter',
          objective: 'vente_directe',
          objectiveLabel: 'Commandes week-end',
          channels: ['whatsapp', 'instagram'],
          enabled: true,
          notes: 'Idéal pour les repas en famille et sorties'
        },
        {
          id: 'slot_7',
          dayOfWeek: 'dimanche',
          dayNumber: 7,
          dayNameFr: 'Dimanche',
          timeSlot: '19:00',
          peakHourLabel: 'Soirée Détente',
          theme: 'Réservations de la Semaine & Avis Clients Chaleureux',
          objective: 'fidelisation',
          objectiveLabel: 'Preuve sociale',
          channels: ['whatsapp'],
          enabled: false
        }
      ];
      break;

    case 'sec_beaute':
      slots = [
        {
          id: 'slot_1',
          dayOfWeek: 'lundi',
          dayNumber: 1,
          dayNameFr: 'Lundi',
          timeSlot: '08:30',
          peakHourLabel: 'Matinée Réveil',
          theme: 'Routine Soin Éclat & Bien-Être de la Semaine',
          objective: 'notoriete',
          objectiveLabel: 'Conseil & Notoriété',
          channels: ['whatsapp', 'instagram'],
          enabled: true
        },
        {
          id: 'slot_2',
          dayOfWeek: 'mardi',
          dayNumber: 2,
          dayNameFr: 'Mardi',
          timeSlot: '13:00',
          peakHourLabel: 'Pause Déjeuner',
          theme: 'Focus Ingrédient Naturel (Karité, Moringa, Huiles)',
          objective: 'engagement',
          objectiveLabel: 'Éducation & Confiance',
          channels: ['whatsapp'],
          enabled: false
        },
        {
          id: 'slot_3',
          dayOfWeek: 'mercredi',
          dayNumber: 3,
          dayNameFr: 'Mercredi',
          timeSlot: '17:30',
          peakHourLabel: 'Descente du Travail',
          theme: 'Avant / Après & Preuve d’Efficacité Réelle',
          objective: 'vente_directe',
          objectiveLabel: 'Vente directe & Témoignage',
          channels: ['whatsapp', 'tiktok'],
          enabled: true,
          notes: 'Montrer les résultats authentiques d’une cliente'
        },
        {
          id: 'slot_4',
          dayOfWeek: 'jeudi',
          dayNumber: 4,
          dayNameFr: 'Jeudi',
          timeSlot: '13:00',
          peakHourLabel: 'Pause Déjeuner',
          theme: 'Pack Duo Complémentaire (Offre Combinée)',
          objective: 'vente_directe',
          objectiveLabel: 'Panier moyen',
          channels: ['whatsapp'],
          enabled: false
        },
        {
          id: 'slot_5',
          dayOfWeek: 'vendredi',
          dayNumber: 5,
          dayNameFr: 'Vendredi',
          timeSlot: '11:00',
          peakHourLabel: 'Al Jumaa Glow',
          theme: 'Beauté Al Jumaa : Parfum, Brume & Peau Parfaite',
          objective: 'urgence_promo',
          objectiveLabel: 'Spécial Vendredi',
          channels: ['whatsapp', 'instagram'],
          enabled: true
        },
        {
          id: 'slot_6',
          dayOfWeek: 'samedi',
          dayNumber: 6,
          dayNameFr: 'Samedi',
          timeSlot: '16:00',
          peakHourLabel: 'Week-end Shopping',
          theme: 'Promo Flash 24h & Livraison Gratuite dès 2 Articles',
          objective: 'urgence_promo',
          objectiveLabel: 'Offre Flash',
          channels: ['whatsapp', 'instagram'],
          enabled: true
        },
        {
          id: 'slot_7',
          dayOfWeek: 'dimanche',
          dayNumber: 7,
          dayNameFr: 'Dimanche',
          timeSlot: '20:30',
          peakHourLabel: 'Soirée',
          theme: 'Avis Clients & Préparation des Colis de Lundi',
          objective: 'fidelisation',
          objectiveLabel: 'Réassurance',
          channels: ['whatsapp'],
          enabled: false
        }
      ];
      break;

    case 'sec_ecommerce':
      slots = [
        {
          id: 'slot_1',
          dayOfWeek: 'lundi',
          dayNumber: 1,
          dayNameFr: 'Lundi',
          timeSlot: '09:00',
          peakHourLabel: 'Matinée Réveil',
          theme: 'Nouveaux Arrivages E-commerce & Produits Tendance',
          objective: 'vente_directe',
          objectiveLabel: 'Arrivage & Vente',
          channels: ['whatsapp', 'tiktok'],
          enabled: true,
          notes: 'Présenter le produit phare de la semaine avec prix en FCFA'
        },
        {
          id: 'slot_2',
          dayOfWeek: 'mardi',
          dayNumber: 2,
          dayNameFr: 'Mardi',
          timeSlot: '12:45',
          peakHourLabel: 'Pause Déjeuner',
          theme: 'Démonstration Produit en Vidéo & Déballage Colis',
          objective: 'engagement',
          objectiveLabel: 'Démonstration réelle',
          channels: ['whatsapp', 'instagram'],
          enabled: false
        },
        {
          id: 'slot_3',
          dayOfWeek: 'mercredi',
          dayNumber: 3,
          dayNameFr: 'Mercredi',
          timeSlot: '13:00',
          peakHourLabel: 'Pause Déjeuner',
          theme: 'Zoom Caractéristiques & Avantages Clients Concrets',
          objective: 'notoriete',
          objectiveLabel: 'Qualité & Valeur',
          channels: ['whatsapp', 'facebook'],
          enabled: true,
          notes: 'Mettre l’accent sur la résolution d’un problème quotidien'
        },
        {
          id: 'slot_4',
          dayOfWeek: 'jeudi',
          dayNumber: 4,
          dayNameFr: 'Jeudi',
          timeSlot: '17:30',
          peakHourLabel: 'Descente du Travail',
          theme: 'Preuve Sociale : Colis Clients Expédiés & Retours Positifs',
          objective: 'fidelisation',
          objectiveLabel: 'Preuve sociale',
          channels: ['whatsapp'],
          enabled: false
        },
        {
          id: 'slot_5',
          dayOfWeek: 'vendredi',
          dayNumber: 5,
          dayNameFr: 'Vendredi',
          timeSlot: '10:30',
          peakHourLabel: 'Matinée Al Jumaa',
          theme: 'Spécial Al Jumaa : Pack Promo Flash 24h & Cadeau Surprise',
          objective: 'urgence_promo',
          objectiveLabel: 'Offre limitée',
          channels: ['whatsapp', 'facebook', 'instagram'],
          enabled: true,
          notes: 'Promotion limitée dans le temps pour susciter l’action immédiate'
        },
        {
          id: 'slot_6',
          dayOfWeek: 'samedi',
          dayNumber: 6,
          dayNameFr: 'Samedi',
          timeSlot: '15:30',
          peakHourLabel: 'Week-end Achats',
          theme: 'Livraison Rapide le Jour Même à Dakar & Envois Régions',
          objective: 'urgence_promo',
          objectiveLabel: 'Livraison express',
          channels: ['whatsapp', 'tiktok'],
          enabled: true,
          notes: 'Mettre en avant le paiement à la livraison Wave ou espèces'
        },
        {
          id: 'slot_7',
          dayOfWeek: 'dimanche',
          dayNumber: 7,
          dayNameFr: 'Dimanche',
          timeSlot: '20:30',
          peakHourLabel: 'Soirée Détente',
          theme: 'Dernières Pièces Disponibles & Réservations pour Lundi',
          objective: 'fidelisation',
          objectiveLabel: 'Réservations',
          channels: ['whatsapp'],
          enabled: false
        }
      ];
      break;

    case 'sec_mode':
    default:
      slots = [
        {
          id: 'slot_1',
          dayOfWeek: 'lundi',
          dayNumber: 1,
          dayNameFr: 'Lundi',
          timeSlot: '08:30',
          peakHourLabel: 'Matinée Réveil',
          theme: 'Collection de la Semaine & Nouveautés Arrivées',
          objective: 'vente_directe',
          objectiveLabel: 'Nouveauté & Vente',
          channels: ['whatsapp', 'instagram'],
          enabled: true,
          notes: 'Mettre en avant 1 pièce forte pour lancer les commandes dès le matin'
        },
        {
          id: 'slot_2',
          dayOfWeek: 'mardi',
          dayNumber: 2,
          dayNameFr: 'Mardi',
          timeSlot: '12:45',
          peakHourLabel: 'Pause Déjeuner',
          theme: 'Zoom Finition & Matière Tissu Haut de Gamme',
          objective: 'notoriete',
          objectiveLabel: 'Qualité produit',
          channels: ['whatsapp'],
          enabled: false
        },
        {
          id: 'slot_3',
          dayOfWeek: 'mercredi',
          dayNumber: 3,
          dayNameFr: 'Mercredi',
          timeSlot: '13:00',
          peakHourLabel: 'Pause Déjeuner',
          theme: 'Focus Produit Vedette : Coupe, Tailles & Essayage Vidéo',
          objective: 'engagement',
          objectiveLabel: 'Démonstration réelle',
          channels: ['whatsapp', 'tiktok'],
          enabled: true,
          notes: 'Vidéo en mouvement montrant le tombé du vêtement'
        },
        {
          id: 'slot_4',
          dayOfWeek: 'jeudi',
          dayNumber: 4,
          dayNameFr: 'Jeudi',
          timeSlot: '17:30',
          peakHourLabel: 'Descente du Travail',
          theme: 'Tenues Assorties & Idée de Style Clé en Main',
          objective: 'vente_directe',
          objectiveLabel: 'Vente croisée',
          channels: ['whatsapp'],
          enabled: false
        },
        {
          id: 'slot_5',
          dayOfWeek: 'vendredi',
          dayNumber: 5,
          dayNameFr: 'Vendredi',
          timeSlot: '10:30',
          peakHourLabel: 'Matinée Al Jumaa',
          theme: 'Spécial Al Jumaa : Bazin, Soie, Brodé & Tenues de Cérémonie',
          objective: 'urgence_promo',
          objectiveLabel: 'Temps fort vendredi',
          channels: ['whatsapp', 'facebook', 'instagram'],
          enabled: true,
          notes: 'Grand rendez-vous culturel au Sénégal : tenues élégantes pour la prière et sorties'
        },
        {
          id: 'slot_6',
          dayOfWeek: 'samedi',
          dayNumber: 6,
          dayNameFr: 'Samedi',
          timeSlot: '16:00',
          peakHourLabel: 'Week-end Shopping',
          theme: 'Flash Vente Week-end : Pièces Limitées & Livraison dans l’Après-Midi',
          objective: 'urgence_promo',
          objectiveLabel: 'Urgence 24h',
          channels: ['whatsapp', 'instagram'],
          enabled: true,
          notes: 'Mettre l’accent sur la livraison rapide à Dakar et régions'
        },
        {
          id: 'slot_7',
          dayOfWeek: 'dimanche',
          dayNumber: 7,
          dayNameFr: 'Dimanche',
          timeSlot: '20:45',
          peakHourLabel: 'Soirée Détente',
          theme: 'Teaser des Arrivages de Lundi & Témoignages Clients Satisfaits',
          objective: 'fidelisation',
          objectiveLabel: 'Preuve sociale',
          channels: ['whatsapp'],
          enabled: false
        }
      ];
      break;
  }

  const activeSlots = slots.filter(s => s.enabled);

  return {
    id: `sched_${userId || 'usr_default'}`,
    userId,
    frequency: 'equilibre_3j',
    frequencyLabel: 'Rythme Régulier (4 jours recommandés pour le Sénégal)',
    activeDaysCount: activeSlots.length,
    slots,
    autoAdaptFeed: true,
    preferredPublishHours: ['08:30', '13:00', '16:00'],
    culturalEventsEnabled: true,
    primaryAudienceGoal: 'Augmenter les commandes WhatsApp directes à Dakar',
    updatedAt: new Date().toISOString()
  };
}

/**
 * Returns the slot matching the current day of the week (1 = Lundi, 7 = Dimanche)
 */
export function getTodayScheduledSlot(schedule?: EditorialSchedule | null): EditorialCalendarSlot | null {
  if (!schedule || !schedule.slots) return null;
  const currentDayOfWeek = new Date().getDay(); // 0 = Sunday, 1 = Monday, ...
  const normalizedDayNumber = currentDayOfWeek === 0 ? 7 : currentDayOfWeek;
  const found = schedule.slots.find(s => s.dayNumber === normalizedDayNumber && s.enabled);
  return found || null;
}

/**
 * Returns the next upcoming scheduled slot
 */
export function getNextUpcomingSlot(schedule?: EditorialSchedule | null): { slot: EditorialCalendarSlot; isToday: boolean } | null {
  if (!schedule || !schedule.slots) return null;
  const currentDayOfWeek = new Date().getDay();
  const todayNumber = currentDayOfWeek === 0 ? 7 : currentDayOfWeek;

  // Check today first
  const todaySlot = schedule.slots.find(s => s.dayNumber === todayNumber && s.enabled);
  if (todaySlot) {
    return { slot: todaySlot, isToday: true };
  }

  // Otherwise find the next enabled day in order
  for (let offset = 1; offset <= 7; offset++) {
    let nextDayNum = (todayNumber + offset) % 7;
    if (nextDayNum === 0) nextDayNum = 7;
    const slot = schedule.slots.find(s => s.dayNumber === nextDayNum && s.enabled);
    if (slot) {
      return { slot, isToday: false };
    }
  }

  return null;
}

/**
 * Filter or order weekly assignments to match the merchant's custom editorial calendar
 */
export function adaptAssignmentsToSchedule(
  assignments: ContentAssignment[],
  schedule?: EditorialSchedule | null
): ContentAssignment[] {
  if (!schedule || !schedule.slots || !schedule.autoAdaptFeed) {
    return assignments;
  }

  const enabledDayNumbers = new Set(
    schedule.slots.filter(s => s.enabled).map(s => s.dayNumber)
  );

  // If no day is enabled, fallback to original list
  if (enabledDayNumbers.size === 0) return assignments;

  const dayNameToNumber: Record<string, number> = {
    lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6, dimanche: 7,
    mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 7
  };

  // Annotate each assignment with the matching calendar slot if available
  return assignments.map(a => {
    let dayNum = a.dayOfWeek || a.idea?.dayOfWeek;
    if (!dayNum && a.idea?.suggestedDay) {
      const cleanDay = a.idea.suggestedDay.trim().toLowerCase();
      dayNum = dayNameToNumber[cleanDay];
    }
    const matchingSlot = dayNum ? schedule.slots.find(s => s.dayNumber === dayNum) : undefined;

    if (matchingSlot && matchingSlot.enabled) {
      return {
        ...a,
        isCustomCalendarMatched: true,
        calendarSlot: matchingSlot
      };
    }

    return a;
  });
}
