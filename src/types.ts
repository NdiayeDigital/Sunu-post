export type UserRole = 'ENTREPRENEUR' | 'ADMIN';
export type AccountStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type ContentStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED';
export type DeliveryStatus = 'PENDING' | 'SENT' | 'OPENED' | 'COPIED' | 'DOWNLOADED' | 'USED';
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'CANCELLED' | 'EXPIRED' | 'PENDING_VALIDATION';
export type PaymentStatus = 'INITIATED' | 'PENDING_CONFIRMATION' | 'PAID' | 'FAILED' | 'REFUNDED';
export type NotificationChannel = 'EMAIL' | 'SMS' | 'WHATSAPP' | 'IN_APP';
export type FeedbackResult = 'NO_RESULT' | 'MESSAGE' | 'CALL' | 'VISIT' | 'ORDER' | 'RESERVATION' | 'OTHER';
export type PreferredLanguage = 'fr' | 'wolof' | 'mixte';

export interface User {
  id: string;
  email: string;
  phone: string;
  password?: string;
  initialPassword?: string;
  name: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  status: AccountStatus;
  commercialCode?: string;
  createdAt: string;
}

export interface BusinessProfile {
  id: string;
  userId: string;
  businessName: string;
  sectorId: string;
  subCategory?: string;
  locationId: string;
  country?: string;
  neighborhood?: string;
  description: string;
  targetAudience: string;
  whatsappNumber: string;
  instagramHandle?: string;
  instagramUrl?: string;
  tiktokHandle?: string;
  tiktokUrl?: string;
  facebookPage?: string;
  facebookUrl?: string;
  commercialCode?: string;
  preferredLanguage: PreferredLanguage;
  tone: 'chaleureux' | 'professionnel' | 'dynamique' | 'promotionnel';
  keyOffers: string[];
  editorialSchedule?: EditorialSchedule;
}

export type DayOfWeek = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi' | 'dimanche';

export interface EditorialCalendarSlot {
  id: string;
  dayOfWeek: DayOfWeek;
  dayNumber: number; // 1 = Lundi, 7 = Dimanche
  dayNameFr: string; // 'Lundi', 'Mardi', etc.
  timeSlot: string; // '08:30', '13:00', '18:30', '21:00'
  peakHourLabel?: string; // 'Matin réveil', 'Pause déjeuner', 'Descente / Fin de journée', 'Soirée calme'
  theme: string; // Ex: 'Nouveauté & Arrivage', 'Offre Flash 24h', 'Spécial Al Jumaa', 'Témoignage Client'
  objective: 'vente_directe' | 'notoriete' | 'engagement' | 'fidelisation' | 'urgence_promo';
  objectiveLabel?: string;
  channels: ('whatsapp' | 'instagram' | 'facebook' | 'tiktok')[];
  enabled: boolean;
  notes?: string;
}

export interface EditorialSchedule {
  id: string;
  userId: string;
  frequency: 'intensif_7j' | 'regulier_5j' | 'equilibre_3j' | 'sur_mesure';
  frequencyLabel: string;
  activeDaysCount: number;
  slots: EditorialCalendarSlot[];
  autoAdaptFeed: boolean;
  preferredPublishHours: string[];
  culturalEventsEnabled: boolean; // Al Jumaa, Magal, Gamou, Korité, Tabaski, Fins de mois
  primaryAudienceGoal?: string;
  updatedAt: string;
}

export interface Sector {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  active: boolean;
  sampleTags: string[];
}

export interface Location {
  id: string;
  name: string;
  region: string;
  code?: string;
  flag?: string;
  type: 'pays' | 'capitale' | 'ville' | 'commune' | 'region';
  active: boolean;
}

export interface ContentIdea {
  id: string;
  title: string;
  objective: string; // e.g. "Obtenir des commandes WhatsApp", "Remplir le salon le vendredi"
  body: string;
  callToAction: string;
  visualSuggestion: string;
  detailedVisualPrompt?: string; // Complete prompt with bracket placeholders [PRODUIT], [PRIX], etc.
  visualTag?: string;
  visualGradient?: string;
  language: PreferredLanguage;
  wolofSnippet?: string;
  wolofSnippetTranslation?: string;
  suggestedDay: string; // e.g. "Mardi", "Vendredi"
  dayOfWeek?: number; // 1 = Lundi, ..., 7 = Dimanche
  suggestedTime?: string; // e.g. "11h30 (avant le déjeuner)"
  hashtags: string[];
  status: ContentStatus;
  sectorId: string;
  locationId?: string;
  campaignId?: string;
  targetAudience?: string;
  createdBy?: string;
  publishedAt?: string;
  createdAt: string;

  // Multi-channel adaptations & TikTok Algorithm Optimizations (Al Amin Ecom standard)
  channelRecommendation?: 'TIKTOK' | 'WHATSAPP' | 'FACEBOOK' | 'INSTAGRAM' | 'MULTI';
  platformScriptTikTok?: string | {
    hook3s: string;
    scriptAction: string;
    caption: string;
    hashtags: string[];
    algorithmAdvice: string;
  };
  platformScriptWhatsApp?: {
    statusSlide1: string;
    statusSlide2?: string;
    ctaMessage: string;
  };
  platformScriptFacebook?: {
    hook: string;
    storyAndPain: string;
    solutionAndProof: string;
    objectionHandling: string;
    cta: string;
  };
  platformScriptInstagram?: {
    visualType: 'Reel' | 'Carrousel' | 'Photo simple';
    captionHeader: string;
    body: string;
    dmTriggerWord: string;
    hashtags: string[];
  };
  platformPostFacebook?: string;
  platformStoryWhatsApp?: string;
  platformPostInstagram?: string;
  algorithmAdvice?: string;
  closingFramework?: string | {
    closingAuthor: string;
    closingPrinciple: string;
    hookType: string;
    objectionTackled: string;
  };
}

export interface AdminSession {
  adminName: string;
  adminId: string;
  adminUser?: User;
  user?: User;
  email?: string;
  token: string;
  adminToken?: string;
  authenticatedAt: string;
  role?: string;
}

export interface CampaignMessage {
  id: string;
  title: string;
  targetChannel: 'WhatsApp Broadcast' | 'Statut / Story' | 'SMS / Relance' | 'Facebook / Instagram';
  timing: string; // e.g. "J-14 avant l'événement", "Le 26 du mois à 10h"
  textTemplate: string;
  wolofVariant?: string;
  ctaType: string;
}

export interface ContentCampaign {
  id: string;
  name: string;
  eventType: 'tabaski' | 'ramadan' | 'magal' | 'rentree' | 'fin_de_mois' | 'promo' | 'general';
  description: string;
  badge: string;
  startDate: string;
  endDate: string;
  sectorId?: string;
  locationId?: string;
  ideasCount: number;
  active: boolean;
  colorTheme: string;
  // Quand lancer
  whenToLaunch: string;
  bestPostingHours: string;
  timelinePhases: {
    phase: string;
    period: string;
    action: string;
  }[];
  // Comment lancer
  howToLaunchGuide: {
    stepNumber: number;
    title: string;
    instructions: string;
    proTip: string;
  }[];
  // Messages prêts à envoyer
  readyMessages: CampaignMessage[];
}

export interface ContentAssignment {
  id: string;
  contentIdeaId: string;
  userId: string;
  weekStart: string; // YYYY-MM-DD
  deliveryStatus: DeliveryStatus;
  sentAt?: string;
  openedAt?: string;
  copiedAt?: string;
  downloadedAt?: string;
  usedAt?: string;
  feedback?: {
    result: FeedbackResult;
    rating: number; // 1 to 5
    comment?: string;
    submittedAt: string;
  };
  idea?: ContentIdea;
  dayOfWeek?: number;
  isCustomCalendarMatched?: boolean;
  calendarSlot?: EditorialCalendarSlot;
}

export interface Plan {
  id: string;
  name: string;
  priceXof: number;
  billingPeriod: 'hebdomadaire' | 'mensuel' | 'annuel' | 'ponctuel';
  ideasPerWeek: number;
  hasVisuals: boolean;
  hasWolofVariants: boolean;
  hasCampaignPacks: boolean;
  hasWhatsappDirect: boolean;
  hasHumanReview: boolean;
  hasClosingAssistant?: boolean;
  supportLevel?: string;
  description: string;
  originalPriceXof?: number;
  features?: string[];
  popular?: boolean;
  badge?: string;
  active: boolean;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  startAt: string;
  endAt: string;
  autoRenew: boolean;
  plan?: Plan;
  trialDaysLeft?: number;
  trialDaysTotal?: number;
  isTrialExpired?: boolean;
  daysLeft?: number;
  isExpired?: boolean;
  hasHadPaidSubscription?: boolean;
  // Paid plan in pending validation (Monthly or Annual chosen by user, awaiting SASPay validation)
  pendingPlanId?: string;
  pendingPlanName?: string;
  pendingPaymentRef?: string;
  paymentStatus?: 'PENDING_ADMIN' | 'REJECTED' | 'APPROVED' | 'NONE';
  // Mode Essai Immédiat 24h (Période de grâce avant validation SASPay)
  gracePeriodEndAt?: string;
  isGracePeriodActive?: boolean;
  graceHoursLeft?: number;
  isPendingAdmin?: boolean;
}

export interface Payment {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  businessName?: string;
  planId: string;
  planName: string;
  amountXof: number;
  provider: 'WAVE' | 'ORANGE_MONEY' | 'FREE' | 'CASH' | 'CARD' | 'SASPAY' | 'PAYSIKA';
  reference: string;
  senderPhone?: string;
  commercialCode?: string;
  status: PaymentStatus;
  checkoutUrl?: string;
  saspaySlug?: string;
  saspayTransactionId?: string;
  notes?: string;
  estimatedValidationMinutes?: number;
  invoiceStatus?: 'PENDING' | 'RECEIPT_VALIDATED' | 'REJECTED';
  receiptNumber?: string;
  approvedAt?: string;
  createdAt: string;
  paidAt?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  channel: NotificationChannel;
  type: 'WEEKLY_IDEAS' | 'PAYMENT_CONFIRMED' | 'CAMPAIGN_ALERT' | 'REMINDER';
  title: string;
  message: string;
  status: 'SENT' | 'READ';
  sentAt: string;
  actionUrl?: string;
}

export interface UsageEvent {
  id: string;
  userId: string;
  userEmail?: string;
  contentIdeaId?: string;
  contentTitle?: string;
  eventType: 'REGISTRATION' | 'PROFILE_COMPLETED' | 'VIEW_IDEA' | 'COPY_TEXT' | 'COPY_CTA' | 'DOWNLOAD_IMAGE' | 'SHARE_WHATSAPP' | 'MARK_USED' | 'FEEDBACK_SUBMITTED' | 'PAYMENT_INITIATED' | 'PAYMENT_CONFIRMED' | 'PAYMENT_CANCELLED' | 'LOGIN' | 'CALENDAR_UPDATED' | 'CUSTOM_TEXT_GENERATED';
  details?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  roleOrBusiness: string;
  sector: string;
  sectorId: string;
  location: string;
  avatarEmoji: string;
  avatarBg: string;
  photoUrl?: string;
  revenueGain?: string;
  rating: number;
  quote: string;
  wolofSnippet?: string;
  concreteResult: string;
  planBadge: string;
  verified: boolean;
  date: string;
}

export interface AnalyticsSummary {
  totalUsers: number;
  activeUsers: number;
  completedProfiles: number;
  profileCompletionRate: number;
  activatedUsers: number;
  activationRate: number;
  retainedUsers: number;
  usageRate: number;
  paidUsers: number;
  paidConversionRate: number;
  freePacksCount: number;
  monthlyProPacksCount: number;
  annualVipPacksCount: number;
  totalRevenueXof: number;
  weeklyRevenueXof: number;
  monthlyRevenueXof: number;
  totalCopiesCount: number;
  totalSharesCount: number;
  totalFeedbackCount: number;
  commercialResultsBreakdown: {
    orders: number;
    messages: number;
    visits: number;
    calls: number;
    reservations: number;
    other: number;
  };
}

export interface GeneratedProductCopy {
  id: string;
  type: 'WHATSAPP_PROMO' | 'STORY_9_16' | 'INSTA_FACEBOOK';
  title: string;
  hook: string;
  body: string;
  callToAction: string;
  wolofSnippet?: string;
  priceFormatted?: string;
  hashtags?: string[];
  createdAt: string;
}

export interface ProductItem {
  id: string;
  userId: string;
  name: string;
  category: string;
  priceXof: number;
  promoPriceXof?: number;
  description: string;
  photoUrl: string;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'PREORDER' | 'OUT_OF_STOCK';
  badge?: string;
  badgeTag?: string;
  features?: string[];
  copies?: GeneratedProductCopy[];
  createdAt: string;
  updatedAt?: string;
}

export interface WeeklyNotificationConfig {
  enabled: boolean;
  dayOfWeek: number; // 0 = Dimanche, 1 = Lundi, 2 = Mardi, 3 = Mercredi, 4 = Jeudi, 5 = Vendredi, 6 = Samedi
  preferredTime: string; // e.g. "08:30"
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  autoOpenOnAlert?: boolean;
  browserPushEnabled: boolean;
  serviceWorkerPushActive?: boolean;
  periodicSyncSupported?: boolean;
  pushSubscriptionEndpoint?: string;
  permissionPromptDismissed?: boolean;
  lastNotifiedWeek?: string; // e.g. "2026-W38"
  lastTestSentAt?: string;
}

export interface ReminderSettings {
  enabled: boolean;
  preferredTime: string; // e.g. "12:30"
  daysOfWeek: number[]; // 0 = Sunday, 1 = Monday...
  browserPushEnabled: boolean;
  whatsappReminderEnabled: boolean;
  streakDays: number;
  lastNotifiedDate?: string;
  // Weekly push configuration
  weeklyReminderEnabled?: boolean;
  weeklyReminderDay?: number; // 1 = Lundi
  weeklyReminderTime?: string; // e.g. "08:30"
  weeklySoundEnabled?: boolean;
  lastWeeklyNotifiedWeek?: string;
}

export type ProspectStage = 'CHAUD' | 'TIEDE' | 'HESITANT' | 'RELANCE' | 'CLOSÉ' | 'ARCHIVE';

export interface Prospect {
  id: string;
  name: string;
  phone: string;
  interestProduct?: string;
  priceQuoted?: string;
  notes?: string;
  stage: ProspectStage;
  city?: string;
  createdAt: string;
  lastContactedAt?: string;
}

