import type {
  Sector,
  Location,
  Plan,
  ContentCampaign,
  ContentIdea,
  User,
  BusinessProfile,
  Subscription,
  Payment,
  UsageEvent,
  AuditLog,
  Testimonial
} from '../types.ts';

export const SECTORS: Sector[] = [
  {
    id: 'sec_restaurant',
    name: 'Restaurants, Fast-foods & Traiteurs',
    slug: 'restaurant-traiteur',
    icon: 'Utensils',
    description: 'Plats du jour, fast-food, grillades dibiterie, traiteurs et pauses déjeuner.',
    active: true,
    sampleTags: ['Plat du jour', 'Thiéboudienne', 'Dibiterie', 'Livraison bureau', 'Burger Yassa']
  },
  {
    id: 'sec_beaute',
    name: 'Salons de coiffure & Beauté',
    slug: 'coiffure-beaute',
    icon: 'Sparkles',
    description: 'Tresses, soins capillaires, ongles, maquillage et esthétique.',
    active: true,
    sampleTags: ['Tresses africaines', 'Brushing vendredi', 'Onglerie', 'Gommage', 'Nappy']
  },
  {
    id: 'sec_mode',
    name: 'Boutiques Robes, Prêt-à-porter & Bazin',
    slug: 'robes-mode-habillement',
    icon: 'Shirt',
    description: 'Robes chic de soirée, tailleurs, tissus Bazin riche Getzner, djellabas et prêt-à-porter.',
    active: true,
    sampleTags: ['Robe chic', 'Bazin riche Getzner', 'Robe de soirée', 'Arrivage Dubaï', 'Tenue Tabaski']
  },
  {
    id: 'sec_bijoux',
    name: 'Bijouterie, Montres & Parures de Luxe',
    slug: 'bijoux-montres-luxe',
    icon: 'Gem',
    description: 'Bijoux or/plaqué or garanti, parures de mariage, montres de prestige, colliers et bagues.',
    active: true,
    sampleTags: ['Parure de mariage', 'Montre de luxe', 'Plaqué or certifié', 'Bague fiançailles', 'Cadeau précieux']
  },
  {
    id: 'sec_patisserie',
    name: 'Pâtisseries & Gourmandises',
    slug: 'patisserie-gourmandises',
    icon: 'Cake',
    description: 'Gâteaux d’anniversaire, viennoiseries, desserts, jus locaux bissap/bouye.',
    active: true,
    sampleTags: ['Gâteau anniversaire', 'Croissants chauds', 'Jus bissap', 'Box goûter', 'Pastels']
  },
  {
    id: 'sec_ecommerce',
    name: 'E-commerce Général, Gadgets & Maison',
    slug: 'ecommerce-produits',
    icon: 'ShoppingBag',
    description: 'Gadgets utiles, électroménager, accessoires téléphonie, articles de maison et multi-produits.',
    active: true,
    sampleTags: ['Gadgets utiles', 'High-tech Dakar', 'Paiement à la livraison', 'Livraison 24h', 'Promo flash']
  },
  {
    id: 'sec_services',
    name: 'Prestataires de services locaux',
    slug: 'services-locaux',
    icon: 'Wrench',
    description: 'Pressing, plomberie, électricité, nettoyage, déménagement et réparations.',
    active: true,
    sampleTags: ['Dépannage express', 'Pressing rapide', 'Nettoyage canapé', 'Devis WhatsApp']
  },
  {
    id: 'sec_evenement',
    name: 'Événementiel, Déco & Cérémonies',
    slug: 'evenement-ceremonies',
    icon: 'PartyPopper',
    description: 'Décoration de baptêmes, mariages, anniversaires et sonorisation.',
    active: true,
    sampleTags: ['Déco baptême', 'Mariage royal', 'Pack anniversaire', 'Buffet traiteur']
  },
  {
    id: 'sec_auto_moto',
    name: 'Auto, Moto & Transport',
    slug: 'auto-transport',
    icon: 'Car',
    description: 'Lavage auto, pièces détachées, entretien mécanique et location de véhicules.',
    active: true,
    sampleTags: ['Lavage VIP', 'Vidange rapide', 'Pneus neufs', 'Location Dakar']
  }
];

export const LOCATIONS: Location[] = [
  { id: 'loc_senegal', name: 'Sénégal', region: 'Afrique de l\'Ouest (UEMOA)', code: 'SN', flag: '🇸🇳', type: 'pays', active: true },
  { id: 'loc_cote_ivoire', name: 'Côte d’Ivoire', region: 'Afrique de l\'Ouest (UEMOA)', code: 'CI', flag: '🇨🇮', type: 'pays', active: true },
  { id: 'loc_mali', name: 'Mali', region: 'Afrique de l\'Ouest (UEMOA)', code: 'ML', flag: '🇲🇱', type: 'pays', active: true },
  { id: 'loc_guinee', name: 'Guinée Conakry', region: 'Afrique de l\'Ouest', code: 'GN', flag: '🇬🇳', type: 'pays', active: true },
  { id: 'loc_cameroun', name: 'Cameroun', region: 'Afrique Centrale (CEMAC)', code: 'CM', flag: '🇨🇲', type: 'pays', active: true },
  { id: 'loc_benin', name: 'Bénin', region: 'Afrique de l\'Ouest (UEMOA)', code: 'BJ', flag: '🇧🇯', type: 'pays', active: true },
  { id: 'loc_togo', name: 'Togo', region: 'Afrique de l\'Ouest (UEMOA)', code: 'TG', flag: '🇹🇬', type: 'pays', active: true },
  { id: 'loc_burkina', name: 'Burkina Faso', region: 'Afrique de l\'Ouest (UEMOA)', code: 'BF', flag: '🇧🇫', type: 'pays', active: true },
  { id: 'loc_gabon', name: 'Gabon', region: 'Afrique Centrale (CEMAC)', code: 'GA', flag: '🇬🇦', type: 'pays', active: true },
  { id: 'loc_congo', name: 'Congo', region: 'Afrique Centrale (CEMAC)', code: 'CG', flag: '🇨🇬', type: 'pays', active: true },
  { id: 'loc_rdc', name: 'RD Congo (RDC)', region: 'Afrique Centrale', code: 'CD', flag: '🇨🇩', type: 'pays', active: true },
  { id: 'loc_autre_pays', name: 'Autre pays (International & Diaspora)', region: 'International', code: 'INT', flag: '🌍', type: 'pays', active: true },
];

export const PLANS: Plan[] = [
  {
    id: 'plan_decouverte',
    name: 'Essai Gratuit (7 Jours)',
    priceXof: 0,
    billingPeriod: 'hebdomadaire',
    ideasPerWeek: 3,
    hasVisuals: false,
    hasWolofVariants: false,
    hasCampaignPacks: false,
    hasWhatsappDirect: true,
    hasHumanReview: false,
    hasClosingAssistant: false,
    description: 'Période de test 100% offerte pendant 7 jours. Après les 7 jours, l’abonnement gratuit est strictement terminé et l’accès est verrouillé jusqu’au passage à l’abonnement payant.',
    features: [
      'Accès complet de test pendant 7 jours',
      '3 idées de publication de bienvenue',
      'Formules d’appels à l’action basiques',
      'Partage WhatsApp rapide en 1 clic',
      'Verrouillage définitif après 7 jours'
    ],
    badge: 'Essai 7 Jours',
    active: true
  },
  {
    id: 'plan_mensuel_pro',
    name: 'Pack Mensuel Pro',
    priceXof: 4900,
    billingPeriod: 'mensuel',
    ideasPerWeek: 7,
    hasVisuals: true,
    hasWolofVariants: true,
    hasCampaignPacks: true,
    hasWhatsappDirect: true,
    hasHumanReview: true,
    hasClosingAssistant: true,
    description: 'La formule complète pour maximiser vos ventes pendant 30 jours : Idées quotidiennes, accroches Wolof & Français, modèles visuels, assistant de closing WhatsApp et packs fêtes.',
    features: [
      'Publications quotidiennes illimitées (30 jours)',
      'Appels à l’action percutants & offres irrésistibles',
      'Accroches authentiques (Wolof & Français)',
      'Modèles de visuels graphiques haute définition',
      'Packs de fêtes et événements (Tabaski, Magal, Fin de mois)',
      'Relecture éditoriale personnalisée de vos annonces',
      'Assistant de Closing WhatsApp illimité',
      'Paiement direct par lien Wave (4 900 FCFA)'
    ],
    popular: true,
    badge: 'Le Plus Choisi',
    active: true
  },
  {
    id: 'plan_annuel_vip',
    name: 'Pack Annuel VIP',
    priceXof: 39900,
    billingPeriod: 'annuel',
    ideasPerWeek: 7,
    hasVisuals: true,
    hasWolofVariants: true,
    hasCampaignPacks: true,
    hasWhatsappDirect: true,
    hasHumanReview: true,
    hasClosingAssistant: true,
    description: 'Le pack tout-en-un annuel pour dominer votre secteur toute l’année avec économie exclusive (l’équivalent de plusieurs mois offerts !).',
    features: [
      'Tout le contenu du Pack Mensuel Pro pendant 12 mois complets',
      'Économisez 18 900 FCFA sur l’année (plusieurs mois offerts)',
      'Assistant de Closing WhatsApp VIP illimité',
      'Accès prioritaire à TOUTES les campagnes et fêtes sénégalaises',
      'Relecture éditoriale personnalisée et retouches express en 2h',
      'Support VIP dédié sur WhatsApp 7j/7',
      'Paiement sécurisé SASPay / Mobile Money (39 900 FCFA)'
    ],
    badge: 'Offre Annuelle',
    active: true
  }
];

export const CAMPAIGNS: ContentCampaign[] = [
  {
    id: 'camp_tabaski_2026',
    name: 'Opération Spéciale Tabaski',
    eventType: 'tabaski',
    description: 'Contenus ciblés sur les commandes anticipées de tenues, coiffures, grillades, épices et cadeaux.',
    badge: 'Grande fête',
    startDate: '2026-05-15',
    endDate: '2026-06-20',
    ideasCount: 8,
    active: true,
    colorTheme: 'from-amber-600 to-emerald-700',
    whenToLaunch: 'À démarrer impérativement 3 à 4 semaines avant la fête (dès J-25) pour sécuriser les acomptes avant l\'engorgement des ateliers et livreurs.',
    bestPostingHours: 'Matinée entre 10h00 et 12h30 (statuts WhatsApp) et Soirée entre 19h30 et 21h30 (Facebook & Instagram).',
    timelinePhases: [
      {
        phase: 'Phase 1 : Anticipation & Teasing',
        period: 'J-25 à J-15',
        action: 'Présentez les modèles exclusifs et annoncez le nombre limité de places pour les commandes sur-mesure.'
      },
      {
        phase: 'Phase 2 : Collecte des Acomptes Wave/OM',
        period: 'J-14 à J-7',
        action: 'Relancez les prospects avec le bouton d\'acompte Wave direct. Fixez la date limite de prise de commande.'
      },
      {
        phase: 'Phase 3 : Clôture & Retraits',
        period: 'J-6 à J-1',
        action: 'Diffusez les plannings de livraison et proposez des articles d\'accessoires / compléments prêts à emporter.'
      }
    ],
    howToLaunchGuide: [
      {
        stepNumber: 1,
        title: 'Publier le Teaser en Statut WhatsApp avec Prix & Acompte',
        instructions: 'Postez 3 à 5 photos bien éclairées de vos nouveautés avec la mention claire de l\'acompte demandé (ex: 50% par Wave).',
        proTip: 'Ajoutez une note vocale courte de 15 secondes en Wolof chaleureux sur votre statut WhatsApp pour humaniser l\'offre.'
      },
      {
        stepNumber: 2,
        title: 'Envoyer le Message Broadcast aux Anciens Clients',
        instructions: 'Utilisez la liste de diffusion WhatsApp pour remercier vos clients de leur fidélité et leur offrir la priorité.',
        proTip: 'Ne créez pas de groupe public ! Utilisez toujours la liste de diffusion (Broadcast) pour que chaque client reçoive un message individuel.'
      },
      {
        stepNumber: 3,
        title: 'Activer le Paiement Mobile Direct (Wave / OM)',
        instructions: 'Partagez votre QR code ou lien marchand Wave direct pour que le client confirme sans friction.',
        proTip: 'Dès réception de l\'acompte, envoyez un reçu photo ou texte avec le numéro de commande pour rassurer le client.'
      },
      {
        stepNumber: 4,
        title: 'Relance Dernière Chance 48h avant la Clôture',
        instructions: 'Envoyez un message d\'urgence élégant : « Plus que 5 places disponibles pour être livré avant le jour de la fête ».',
        proTip: 'La rareté et la date limite boostent les paiements de 40% auprès des indécis.'
      }
    ],
    readyMessages: [
      {
        id: 'msg_tab_01',
        title: 'Message Diffusion WhatsApp (VIP & Priorité)',
        targetChannel: 'WhatsApp Broadcast',
        timing: 'À envoyer à J-15 à 11h00',
        textTemplate: 'Salam {clientName} ! ✨ La Tabaski approche à grands pas. Chez {businessName}, nous ouvrons officiellement le carnet de commandes exclusives. Pour vous garantir une livraison sans stress avant la fête, réservez votre part dès aujourd’hui avec un acompte Wave direct. Contact direct : {whatsappNumber}.',
        wolofVariant: 'Salam {clientName} ! Tabaski bi dafa jubsi. Jëlal sa part tey bala atelier yi di fess. Waxal ak {businessName} ci WhatsApp {whatsappNumber}.',
        ctaType: 'Paiement Acompte Wave'
      },
      {
        id: 'msg_tab_02',
        title: 'Texte Statut WhatsApp & Story Facebook',
        targetChannel: 'Statut / Story',
        timing: 'Tous les 2 jours à 12h00',
        textTemplate: '⚡️ Tabaski 2026 : Qualité garantie & zéro retard chez {businessName}. Nos modèles partent très vite ! Cliquez sur le lien pour commander ou venez nous voir à {neighborhood}. WhatsApp : {whatsappNumber}',
        wolofVariant: 'Dafa neex té dafa rafet ! Tenue Tabaski bu leer ci {businessName}. Réserver sa place leegi.',
        ctaType: 'Lien WhatsApp Direct'
      },
      {
        id: 'msg_tab_03',
        title: 'Message Relance d’Urgence (Dernières Places)',
        targetChannel: 'SMS / Relance',
        timing: 'À envoyer à J-7 à 18h00',
        textTemplate: 'Dernière alerte Tabaski ! ⚠️ Il ne reste plus que quelques créneaux pour les commandes personnalisées chez {businessName}. Après ce vendredi, nous serons complets. Confirmez vite par WhatsApp au {whatsappNumber}.',
        wolofVariant: 'Bul xaar ba mu tard ! Place yi beug na jeex tey. Envoyer message ci {whatsappNumber}.',
        ctaType: 'Urgence Commande'
      }
    ]
  },
  {
    id: 'camp_ramadan_2026',
    name: 'Période Ramadan & Ndogou',
    eventType: 'ramadan',
    description: 'Idées pour menus de rupture du jeûne, box ndogou, tenues de prière et horaires adaptés.',
    badge: 'Saisonnier',
    startDate: '2026-03-01',
    endDate: '2026-04-05',
    ideasCount: 6,
    active: true,
    colorTheme: 'from-emerald-700 to-teal-900',
    whenToLaunch: 'Lancement dès 3 jours avant le début du mois béni, puis communication quotidienne ciblée entre 15h00 et 17h30 pour les commandes de rupture de jeûne.',
    bestPostingHours: 'Idéalement entre 15h30 et 17h00 (heure où les clients préparent le Ndogou et les commandes du soir).',
    timelinePhases: [
      {
        phase: 'Phase 1 : Annonce des Box & Horaires',
        period: 'Semaine 1',
        action: 'Présentation des formules Ndogou familiales et des tenues décentes pour le mois béni.'
      },
      {
        phase: 'Phase 2 : Formules Entreprises & Partages',
        period: 'Semaines 2 & 3',
        action: 'Ciblage des salariés et associations pour les packs ndogou bureau et dons.'
      },
      {
        phase: 'Phase 3 : Préparation de la Korité',
        period: 'Derniers 10 jours',
        action: 'Bascule vers les tenues et douceurs de la fête de Korité.'
      }
    ],
    howToLaunchGuide: [
      {
        stepNumber: 1,
        title: 'Publier le Menu ou l’Offre Ndogou avant 16h00',
        instructions: 'Postez la photo des mets frais (jus locaux, dattes, pastels, beignets) avec l’heure limite de commande.',
        proTip: 'Indiquez clairement si la livraison à domicile ou au bureau est disponible avant l’Adhan.'
      },
      {
        stepNumber: 2,
        title: 'Proposer des Packs Multi-Personnes',
        instructions: 'Mettez en avant des formules 4 personnes ou bureau avec tarif préférentiel Wave.',
        proTip: 'Les clients préfèrent payer en un clic Wave pour éviter de chercher la monnaie au moment de la livraison.'
      }
    ],
    readyMessages: [
      {
        id: 'msg_ram_01',
        title: 'Diffusion WhatsApp Menu Ndogou Express',
        targetChannel: 'WhatsApp Broadcast',
        timing: 'Du lundi au samedi à 15h00',
        textTemplate: 'Ramadan Kareem ! 🌙 Préparez un Ndogou savoureux et sans fatigue avec {businessName}. Nos box du jour sont prêtes. Livraison garantie avant 18h30 à {neighborhood} et environs. Commandez vite au {whatsappNumber}.',
        wolofVariant: 'Ndogou bu neex té seet ! Commandel tey bala 16h ci {whatsappNumber}.',
        ctaType: 'Commande WhatsApp'
      },
      {
        id: 'msg_ram_02',
        title: 'Statut WhatsApp Tenues & Cadeaux Korité',
        targetChannel: 'Statut / Story',
        timing: 'En soirée à 21h00',
        textTemplate: '✨ Collection Korité & Mois Sacré disponible chez {businessName}. Qualité supérieure et finitions soignées. Venez nous voir ou écrivez-nous sur WhatsApp : {whatsappNumber}.',
        ctaType: 'Visite & Commande'
      }
    ]
  },
  {
    id: 'camp_fin_de_mois',
    name: 'Fin de mois & Salaires (du 25 au 5)',
    eventType: 'fin_de_mois',
    description: 'Publications orientées « Plaisir du week-end », offres spéciales début de mois et promos flash.',
    badge: 'Récurrent (25-5 du mois)',
    startDate: '2026-08-25',
    endDate: '2026-09-05',
    ideasCount: 6,
    active: true,
    colorTheme: 'from-blue-700 to-indigo-900',
    whenToLaunch: 'À activer systématiquement le 25 de chaque mois (date de début des virements de salaires au Sénégal) jusqu\'au 5 du mois suivant.',
    bestPostingHours: 'Vendredi à 11h30 et Samedi matin à 09h30 pour capturer les projets de shopping du week-end.',
    timelinePhases: [
      {
        phase: 'Phase 1 : Annonce Nouveaux Arrivages',
        period: 'Du 25 au 28',
        action: 'Dévoilez les nouvelles pièces et nouveautés pile au moment où les virements arrivent.'
      },
      {
        phase: 'Phase 2 : Offres Spéciales Week-end',
        period: 'Du 29 au 2',
        action: 'Mettez en avant des bundles "Faites-vous plaisir" avec livraison offerte dès 2 articles.'
      },
      {
        phase: 'Phase 3 : Derniers Articles du Mois',
        period: 'Du 3 au 5',
        action: 'Opération déstockage et dernières pièces avant nouvel approvisionnement.'
      }
    ],
    howToLaunchGuide: [
      {
        stepNumber: 1,
        title: 'Cibler le Plaisir et la Récompense',
        instructions: 'Adoptez un ton valorisant : « Vous avez travaillé dur tout le mois, faites-vous plaisir ».',
        proTip: 'Les visuels avec prix barré ou avantage cadeau déclenchent plus d\'achats impulsifs en fin de mois.'
      },
      {
        stepNumber: 2,
        title: 'Mettre en avant le Paiement à la Livraison ou Wave Direct',
        instructions: 'Rassurez l\'acheteur sur la rapidité de la livraison partout à Dakar et régions.',
        proTip: 'Offrez un petit cadeau ou réduction de 1 000 FCFA pour tout paiement Wave avant 14h.'
      }
    ],
    readyMessages: [
      {
        id: 'msg_fdm_01',
        title: 'Broadcast Spécial Salaire & Nouveautés',
        targetChannel: 'WhatsApp Broadcast',
        timing: 'Le 26 du mois à 10h30',
        textTemplate: 'C’est la fin du mois ! 🎉 Vous avez bien mérité de vous faire plaisir. Nouveaux arrivages disponibles chez {businessName}. Stock limité ! Découvrez le catalogue et commandez en 1 clic : {whatsappNumber}.',
        wolofVariant: 'Fin de mois bi jot na ! Défal sa xol kontan ci {businessName}. Waxal ak nun leegi ci {whatsappNumber}.',
        ctaType: 'Catalogue & Commande'
      },
      {
        id: 'msg_fdm_02',
        title: 'Statut Flash Promo Weekend',
        targetChannel: 'Statut / Story',
        timing: 'Vendredi à 12h00',
        textTemplate: '🔥 Offre Spéciale Weekend chez {businessName} : Livraison offerte sur Dakar pour toute commande validée aujourd’hui ! Écrivez-nous vite sur WhatsApp au {whatsappNumber}.',
        ctaType: 'Livraison Offerte'
      }
    ]
  },
  {
    id: 'camp_rentree_scolaire',
    name: 'Rentrée des classes & Nouveautés',
    eventType: 'rentree',
    description: 'Fournitures, tenues enfants, réorganisation de la maison et offres spéciales familles.',
    badge: 'Septembre - Octobre',
    startDate: '2026-09-10',
    endDate: '2026-10-15',
    ideasCount: 5,
    active: true,
    colorTheme: 'from-orange-600 to-amber-700',
    whenToLaunch: 'À démarrer dès début septembre et à intensifier lors des 2 semaines précédant la rentrée officielle.',
    bestPostingHours: 'En soirée entre 20h00 et 22h00 quand les parents planifient les achats de la famille.',
    timelinePhases: [
      {
        phase: 'Phase 1 : Packs Familles & Sérénité',
        period: 'Début Septembre',
        action: 'Mise en avant de packs complets sans stress pour éviter les bousculades de dernière minute.'
      },
      {
        phase: 'Phase 2 : Urgence Rentrée',
        period: 'Semaine précédant la reprise',
        action: 'Livraison express en 24h pour les retardataires.'
      }
    ],
    howToLaunchGuide: [
      {
        stepNumber: 1,
        title: 'Mettre en avant le Gain de Temps pour les Parents',
        instructions: 'Expliquez comment votre offre évite les longues files d\'attente au marché ou dans les magasins.',
        proTip: 'Proposez des packs complets prêts à livrer directement à domicile.'
      }
    ],
    readyMessages: [
      {
        id: 'msg_ren_01',
        title: 'Message Pack Rentrée Sérénité',
        targetChannel: 'WhatsApp Broadcast',
        timing: 'Début septembre à 18h30',
        textTemplate: 'Chers parents, préparez la rentrée en toute tranquillité avec {businessName} ! Évitez le stress des embouteillages et des courses. Commandez vos indispensables directement par WhatsApp au {whatsappNumber}.',
        ctaType: 'Pack Famille'
      }
    ]
  }
];

export { INITIAL_CONTENT_IDEAS } from './contentIdeasData.ts';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr_admin_01',
    email: 'mouhamadoualaminn@gmail.com',
    phone: '+221776064596',
    password: 'SunuPost@2026!Admin',
    name: 'Mouhamadou Al Amine',
    firstName: 'Mouhamadou',
    lastName: 'Al Amine',
    role: 'ADMIN',
    status: 'ACTIVE',
    createdAt: '2026-09-01T00:00:00Z'
  }
];

export const INITIAL_PROFILES: BusinessProfile[] = [];

export const INITIAL_SUBSCRIPTIONS: Subscription[] = [];

export const INITIAL_PAYMENTS: Payment[] = [];

export const INITIAL_USAGE_EVENTS: UsageEvent[] = [];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_01',
    actorId: 'usr_admin_01',
    actorEmail: 'mouhamadoualaminn@gmail.com',
    action: 'SYSTEM_LAUNCH_READY',
    entityType: 'System',
    entityId: 'sys_sunupost_01',
    details: 'Initialisation de la plateforme SunuPost prête pour le lancement commercial',
    createdAt: '2026-09-01T00:00:00Z'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'testi_01',
    name: 'Aminata Sall',
    roleOrBusiness: 'Ami Traiteur & Délices',
    sector: 'Restauration & Traiteur',
    sectorId: 'sec_restaurant',
    location: 'Mermoz & Almadies, Dakar',
    avatarEmoji: '🥘',
    avatarBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
    revenueGain: '+215 000 FCFA / sem.',
    rating: 5,
    quote: 'En publiant le texte calibré sur le Thiéboudienne Penda Mbaye avec le lien direct WhatsApp, j’ai validé 18 commandes fermes avant midi. Mes clients ont adoré l’accroche en wolof et les règlements par Wave sont arrivés immédiatement !',
    wolofSnippet: 'Dafa neex té dafa leer ! Thiéboudienne bi dafa fess tey.',
    concreteResult: '+18 commandes fermes en une matinée',
    planBadge: 'Pack Mensuel Pro',
    verified: true,
    date: 'Il y a 2 jours'
  },
  {
    id: 'testi_02',
    name: 'Fatou Bintou Ndiaye',
    roleOrBusiness: 'Ndeye Couture & Bazin VIP',
    sector: 'Mode & Couture',
    sectorId: 'sec_mode',
    location: 'Parcelles Assainies U14, Dakar',
    avatarEmoji: '👗',
    avatarBg: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    photoUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=300&auto=format&fit=crop&q=80',
    revenueGain: '+480 000 FCFA d’acomptes',
    rating: 5,
    quote: 'Le calendrier commercial Tabaski m’a fait gagner un temps précieux. J’ai publié les statuts WhatsApp prêts à l’emploi : 24 clientes ont versé leur acompte Wave 2 semaines avant la fête, évitant tout encombrement d’atelier.',
    wolofSnippet: 'Jëlal sa part tey bala atelier bi di fess !',
    concreteResult: '24 acomptes Wave reçus pour la Tabaski',
    planBadge: 'Pack Annuel VIP',
    verified: true,
    date: 'Il y a 4 jours'
  },
  {
    id: 'testi_03',
    name: 'El Hadji Malick Fall',
    roleOrBusiness: 'Malick Cuir & Maroquinerie',
    sector: 'Maroquinerie & Commerce',
    sectorId: 'sec_ecommerce',
    location: 'Marché Sandaga / Plateau, Dakar',
    avatarEmoji: '👜',
    avatarBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    revenueGain: '+35% de ventes boutique',
    rating: 5,
    quote: 'Chaque matin, je passais 45 minutes à hésiter sur mes textes. Maintenant, je prends l’idée du jour avec mon contact WhatsApp et mon tarif intégrés : je colle sur mes statuts en 30 secondes et les clients me contactent avec la référence exacte.',
    wolofSnippet: 'Cuir bu am qualité, lii du reuc !',
    concreteResult: 'Gain de 4h/semaine & +35% de contacts WhatsApp',
    planBadge: 'Pack Mensuel Pro',
    verified: true,
    date: 'Il y a 6 jours'
  },
  {
    id: 'testi_04',
    name: 'Khady Guèye',
    roleOrBusiness: 'Khady Glamour Beauté & Tresses',
    sector: 'Coiffure & Esthétique',
    sectorId: 'sec_beaute',
    location: 'Thiès, Cité Lamy',
    avatarEmoji: '✨',
    avatarBg: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    photoUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=300&auto=format&fit=crop&q=80',
    revenueGain: 'Planning 100% complet',
    rating: 5,
    quote: 'La formule d’anticipation du mercredi a rempli tout mon planning de salon pour le vendredi et samedi. Les clientes réservent leur créneau dès le premier statut car les tarifs et conditions sont limpides.',
    wolofSnippet: 'Bul xaar ba Aljuma ! Réserver sa place leegi.',
    concreteResult: 'Planning de week-end complet 4j à l’avance',
    planBadge: 'Pack Mensuel Pro',
    verified: true,
    date: 'Il y a 1 semaine'
  },
  {
    id: 'testi_05',
    name: 'Ousmane Diallo',
    roleOrBusiness: 'Diallo Tech & Accessoires Télécom',
    sector: 'High-Tech & Gadgets',
    sectorId: 'sec_ecommerce',
    location: 'Castors & Liberté 6, Dakar',
    avatarEmoji: '📱',
    avatarBg: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    rating: 5,
    quote: 'La formule paiement à la livraison avec déballage mis en valeur dans les publications rassure énormément les acheteurs. Mon taux de confirmation sur WhatsApp a doublé.',
    concreteResult: '+42% de ventes conclues sur WhatsApp',
    planBadge: 'Formule Visibilité Pro',
    verified: true,
    date: 'Il y a 2 semaines'
  },
  {
    id: 'testi_06',
    name: 'Cheikh Tidiane Diouf',
    roleOrBusiness: 'Diouf Auto & Lavage Express VIP',
    sector: 'Services Locaux & Auto',
    sectorId: 'sec_services',
    location: 'Fann Résidence & Point E',
    avatarEmoji: '🚗',
    avatarBg: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
    rating: 5,
    quote: 'Les commerçants et cadres du Plateau m’envoient un message WhatsApp dès qu’ils voient notre offre lavage du vendredi. Très simple, super efficace.',
    concreteResult: '+15 passages par jour au car-wash',
    planBadge: 'Formule Découverte',
    verified: true,
    date: 'Il y a 2 semaines'
  }
];

