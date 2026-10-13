/**
 * Stratégies de Closing — Al Amin Ecom
 * Référentiel officiel basé sur les 50 situations de vente décryptées
 * à partir des 8 livres de référence mondiaux en négociation et closing :
 * - Zig Ziglar (Closing the Sale)
 * - Brian Tracy (The Psychology of Selling)
 * - Neil Rackham (SPIN Selling)
 * - Jordan Belfort (Way of the Wolf - Straight Line System)
 * - Chris Voss (Never Split the Difference)
 * - Daniel Pink (To Sell Is Human)
 * - Oren Klaff (Pitch Anything)
 * - Alex Hormozi ($100M Offers & $100M Leads)
 */

export interface ClosingSituation {
  id: string;
  number: number;
  category: 'price' | 'trust' | 'hesitation' | 'timing' | 'competition' | 'product_need' | 'remote_whatsapp' | 'b2b' | 'power_dynamics';
  categoryTitle: string;
  title: string;
  clientObjection: string;
  sourceBook: string;
  author: string;
  strategy: string;
  scriptTemplate: string;
  errorToAvoid: string;
  keywords: string[];
}

export interface ClosingPrinciple {
  number: number;
  title: string;
  author: string;
  book: string;
  description: string;
  actionableTip: string;
}

export const CLOSING_PRINCIPLES: ClosingPrinciple[] = [
  {
    number: 1,
    title: 'Ne jamais couper la poire en deux',
    author: 'Chris Voss',
    book: 'Never Split the Difference',
    description: 'Toute concession non négociée ou remise accordée trop vite affaiblit durablement votre relation commerciale future et confirme au client que vos prix étaient gonflés.',
    actionableTip: 'Répondez par une question calibrée : « Comment voulez-vous que je fasse ça et que je reste rentable sur cette vente ? »'
  },
  {
    number: 2,
    title: 'La valeur avant le prix',
    author: 'Alex Hormozi & Zig Ziglar',
    book: '$100M Offers & Closing the Sale',
    description: 'Ne baissez pas le prix immédiatement. Reconstruisez d\'abord la valeur perçue de l\'offre globale (bonus, rapidité, garantie, SAV) pour rendre la comparaison de prix impossible.',
    actionableTip: 'Isolez le problème : « En dehors du prix, est-ce que ce produit correspond exactement à ce que vous cherchiez ? »'
  },
  {
    number: 3,
    title: 'Poser des questions plutôt qu\'affirmer',
    author: 'Neil Rackham & Daniel Pink',
    book: 'SPIN Selling & To Sell Is Human',
    description: 'Le client convaincu par ses propres réponses et réflexions est infiniment plus engagé qu\'un client qui subit un argumentaire monologue.',
    actionableTip: 'Utilisez les Need-Payoff questions : « Si vous continuez sans cette solution encore 3 mois, qu\'est-ce que ça vous coûte en réalité ? »'
  },
  {
    number: 4,
    title: 'Le silence est un outil, pas un vide à combler',
    author: 'Chris Voss',
    book: 'Never Split the Difference',
    description: 'Après avoir annoncé un prix ou posé une question de closing, le premier qui parle perd souvent l\'avantage. Laissez le prospect réfléchir et exprimer sa pensée.',
    actionableTip: 'Après avoir dit « C\'est 15 000 FCFA avec livraison incluse », coupez votre micro ou gardez le silence. Ne vous excusez jamais de votre tarif.'
  },
  {
    number: 5,
    title: 'La certitude sur 3 piliers',
    author: 'Jordan Belfort',
    book: 'Way of the Wolf (Straight Line System)',
    description: 'Une vente échoue si un seul des 3 piliers est faible : la certitude sur le PRODUIT, la certitude sur VOUS (le vendeur), et la certitude sur l\'ENTREPRISE.',
    actionableTip: 'Ne parlez pas que du produit. Rassurez sur qui vous êtes, votre réputation à Dakar/régions et comment vous joindre après l\'achat.'
  },
  {
    number: 6,
    title: 'La vitesse de réponse est reine',
    author: 'Alex Hormozi',
    book: '$100M Leads',
    description: 'En vente sociale et WhatsApp, répondre en moins de 5 minutes change radicalement le taux de conversion. Les prospects contactent souvent 3 vendeurs en même temps.',
    actionableTip: 'Ayez des templates pré-enregistrés prêts à dégainer en 30 secondes pour capter le client pendant qu\'il est en ligne.'
  },
  {
    number: 7,
    title: 'Une urgence doit toujours être réelle',
    author: 'Alex Hormozi',
    book: '$100M Offers',
    description: 'Une fausse urgence détruit irrémédiablement la confiance à long terme. Liez l\'urgence au stock réel, au créneau du livreur ou à un bonus daté du jour.',
    actionableTip: '« La livraison offerte est valable pour les commandes validées avant 14h pour le départ de la tournée de cet après-midi. »'
  },
  {
    number: 8,
    title: 'Le ton compte autant que les mots',
    author: 'Jordan Belfort',
    book: 'Way of the Wolf',
    description: 'L\'assurance, le calme olympien et la sérénité du vendeur influencent la décision du client bien plus que les mots choisis. Ne montrez jamais de panique ou d\'agacement.',
    actionableTip: 'Même face à un client agressif ou qui marchande fort, conservez un ton posé, ferme et professionnel.'
  }
];

export const CLOSING_CATEGORIES = [
  { id: 'all', label: 'Toutes les 50 situations', icon: 'Sparkles', count: 50 },
  { id: 'price', label: '1. Objections Prix (8)', icon: 'DollarSign', count: 8 },
  { id: 'trust', label: '2. Confiance & Crédibilité (6)', icon: 'ShieldCheck', count: 6 },
  { id: 'hesitation', label: '3. Hésitation & "Je vais réfléchir" (6)', icon: 'Clock', count: 6 },
  { id: 'timing', label: '4. Timing & Délais (5)', icon: 'Calendar', count: 5 },
  { id: 'competition', label: '5. Concurrence & Comparaisons (5)', icon: 'Scale', count: 5 },
  { id: 'product_need', label: '6. Produit & Besoin (5)', icon: 'Package', count: 5 },
  { id: 'remote_whatsapp', label: '7. Vente à distance & WhatsApp (6)', icon: 'MessageCircle', count: 6 },
  { id: 'b2b', label: '8. Négociation B2B & Grands Comptes (5)', icon: 'Briefcase', count: 5 },
  { id: 'power_dynamics', label: '9. Silence & Rapport de Force (4)', icon: 'Zap', count: 4 }
];

export const CLOSING_SITUATIONS: ClosingSituation[] = [
  // --- 1. Objections liées au PRIX (Situations 1 à 8) ---
  {
    id: 'sit_01',
    number: 1,
    category: 'price',
    categoryTitle: 'Objections liées au PRIX',
    title: 'Le client dit "c\'est trop cher"',
    clientObjection: 'C\'est trop cher ! Vous pouvez waagnil ma (me faire une réduction) ?',
    sourceBook: 'Closing the Sale / The Psychology of Selling',
    author: 'Zig Ziglar & Brian Tracy',
    strategy: 'Ne jamais baisser le prix immédiatement. Isoler l\'objection pour savoir si le produit convient vraiment. Reconstruire la valeur avant de reparler d\'argent.',
    scriptTemplate: 'Je comprends parfaitement. Juste pour être sûr de bien vous conseiller : en dehors du prix, est-ce que {product} correspond exactement à ce que vous cherchiez ? ... Parfait. Alors laissez-moi vous montrer pourquoi ce tarif de {price} se justifie largement par rapport à ce que ça va vous faire économiser/gagner.',
    errorToAvoid: 'Proposer une réduction avant d\'avoir reconstruit la valeur perçue — cela confirme au client que le prix était surestimé.',
    keywords: ['cher', 'waagnil', 'diminuer', 'rabais', 'prix', 'réduction']
  },
  {
    id: 'sit_02',
    number: 2,
    category: 'price',
    categoryTitle: 'Objections liées au PRIX',
    title: 'Le client compare avec un prix plus bas trouvé ailleurs',
    clientObjection: 'J\'ai vu exactement le même article à 3 000 FCFA moins cher chez un autre vendeur.',
    sourceBook: '$100M Offers',
    author: 'Alex Hormozi',
    strategy: 'Ne jamais concurrencer sur le prix seul : concurrencer sur la valeur perçue de l\'offre globale. Empiler bonus, garanties, rapidité et SAV.',
    scriptTemplate: 'Ce prix ailleurs, c\'est pour le produit seul sans garantie. Chez nous, pour {price}, vous avez {product} + la livraison rapide à {location} + le support WhatsApp direct après-achat + la garantie satisfait ou remboursé. Ce n\'est pas la même offre, donc pas le même prix.',
    errorToAvoid: 'Dénigrer le concurrent au lieu de valoriser son propre écosystème d\'offre.',
    keywords: ['concurrent', 'ailleurs', 'moins cher', 'autre vendeur', 'boutique']
  },
  {
    id: 'sit_03',
    number: 3,
    category: 'price',
    categoryTitle: 'Objections liées au PRIX',
    title: 'Le budget du client est clairement inférieur au prix affiché',
    clientObjection: 'Moi je n\'ai que 5 000 FCFA sur moi pour ce produit.',
    sourceBook: 'SPIN Selling',
    author: 'Neil Rackham',
    strategy: 'Utiliser les questions Need-Payoff pour faire exprimer par le client lui-même le coût de NE PAS acheter, ce qui relativise le budget annoncé.',
    scriptTemplate: 'Si vous continuez sans {product} encore 3 mois, qu\'est-ce que ça vous coûte en réalité en temps et en tracas ? (Laisser le client chiffrer sa douleur avant de reparler de {price}).',
    errorToAvoid: 'Proposer immédiatement une version moins chère et au rabais sans avoir sondé la vraie contrainte budgétaire.',
    keywords: ['budget', 'pas assez', 'moyens', 'poche', 'argent']
  },
  {
    id: 'sit_04',
    number: 4,
    category: 'price',
    categoryTitle: 'Objections liées au PRIX',
    title: 'Vente d\'un produit haut de gamme perçu comme un luxe superflu',
    clientObjection: 'Ce produit est sympa mais c\'est un peu un luxe non ?',
    sourceBook: '$100M Offers (Value Equation)',
    author: 'Alex Hormozi',
    strategy: 'Attaquer l\'équation de valeur : Valeur = (Résultat rêvé × Certitude) / (Délai × Effort). Réduire l\'effort, raccourcir le délai et maximiser la preuve.',
    scriptTemplate: 'Ce n\'est pas juste {product} que vous payez, c\'est le fait de l\'avoir livré chez vous à {location} en 24h, sans aucun effort, avec notre accompagnement WhatsApp direct et une garantie si ça ne marche pas.',
    errorToAvoid: 'Justifier le prix uniquement par les caractéristiques techniques sans parler du résultat final pour le client.',
    keywords: ['luxe', 'haut de gamme', 'superflu', 'cher', 'nécessaire']
  },
  {
    id: 'sit_05',
    number: 5,
    category: 'price',
    categoryTitle: 'Objections liées au PRIX',
    title: 'Le client demande une remise "juste pour voir"',
    clientObjection: 'Faites-moi un geste de 2 000 FCFA et je prends.',
    sourceBook: 'Never Split the Difference',
    author: 'Chris Voss',
    strategy: 'Ne jamais couper la poire en deux. Répondre par une question calibrée qui pousse le client à justifier sa demande ou à revoir ses attentes.',
    scriptTemplate: 'Comment voulez-vous que je fasse ça et que je reste rentable sur cette vente ? (Silence complet, laisser le client répondre).',
    errorToAvoid: 'Répondre immédiatement par un pourcentage de remise, ce qui ouvre la porte à un marchandage sans fin.',
    keywords: ['remise', 'geste', 'rabais', 'marchander', 'couper']
  },
  {
    id: 'sit_06',
    number: 6,
    category: 'price',
    categoryTitle: 'Objections liées au PRIX',
    title: 'Le client veut payer en plusieurs fois / Mobile Money échelonné',
    clientObjection: 'Est-ce que je peux payer une partie maintenant par Wave et le reste plus tard ?',
    sourceBook: 'The Psychology of Selling',
    author: 'Brian Tracy',
    strategy: 'Recadrer le montant en "coût par jour" pour réduire la douleur perçue du prix, puis proposer un échelonnement Wave/OM sécurisé.',
    scriptTemplate: 'Ramené sur un mois, {product} revient à environ 500 FCFA par jour — moins qu\'un café touba ou un petit déjeuner. Vous pouvez bloquer avec un acompte Wave aujourd\'hui et solder le reste à la livraison.',
    errorToAvoid: 'Refuser catégoriquement toute flexibilité de paiement alors qu\'un simple acompte débloquerait la vente.',
    keywords: ['échelonné', 'plusieurs fois', 'tranches', 'acompte', 'wave', 'orange money']
  },
  {
    id: 'sit_07',
    number: 7,
    category: 'price',
    categoryTitle: 'Objections liées au PRIX',
    title: 'Le client hésite entre deux gammes de prix (économique vs premium)',
    clientObjection: 'J\'hésite entre votre premier modèle et le grand modèle plus cher.',
    sourceBook: 'Way of the Wolf (Straight Line System)',
    author: 'Jordan Belfort',
    strategy: 'Mesurer la certitude du client et le guider d\'une voix assurée vers l\'option la plus rentable pour lui sans le laisser dans l\'indécision.',
    scriptTemplate: 'Vu ce que vous m\'avez dit sur votre usage quotidien, la version premium de {product} est clairement plus rentable pour vous sur la durée. Je vous la recommande sans hésiter.',
    errorToAvoid: 'Rester neutre et laisser le client seul face au choix — cela augmente l\'indécision et le risque d\'abandon pur et simple.',
    keywords: ['hésite', 'choix', 'gamme', 'modèle', 'lequel choisir']
  },
  {
    id: 'sit_08',
    number: 8,
    category: 'price',
    categoryTitle: 'Objections liées au PRIX',
    title: 'Le client demande une réduction en pointant un détail mineur',
    clientObjection: 'La couleur n\'est pas tout à fait celle que je voulais, vous baissez le prix de 1 000 F ?',
    sourceBook: 'Closing the Sale (Sharp Angle Close)',
    author: 'Zig Ziglar',
    strategy: 'Technique du Sharp Angle Close : accepter la demande UNIQUEMENT à condition d\'obtenir un engagement ferme et immédiat en retour.',
    scriptTemplate: 'Si je vous fais ce geste exceptionnel de 1 000 FCFA, est-ce que vous validez votre commande dès maintenant avec votre adresse ?',
    errorToAvoid: 'Céder sur le prix sans obtenir en échange un engagement ferme et immédiat.',
    keywords: ['défaut', 'détail', 'couleur', 'geste', 'sharp angle']
  },

  // --- 2. Objections de CONFIANCE et de CRÉDIBILITÉ (Situations 9 à 14) ---
  {
    id: 'sit_09',
    number: 9,
    category: 'trust',
    categoryTitle: 'CONFIANCE et CRÉDIBILITÉ',
    title: '"Comment je sais que je ne vais pas me faire arnaquer ?"',
    clientObjection: 'Il y a trop d\'arnaques sur internet au Sénégal, comment savoir si vous êtes sérieux ?',
    sourceBook: 'To Sell Is Human',
    author: 'Daniel Pink',
    strategy: 'Transparence radicale : répondre par des preuves tangibles et vérifiables plutôt que par de simples promesses orales.',
    scriptTemplate: 'C\'est tout à fait normal d\'être vigilant avec tout ce qui circule. Voici des vidéos réelles de clients qui ont reçu {product}, et vous pouvez vérifier le colis avec le livreur à {location} avant de régler le solde.',
    errorToAvoid: 'Se contenter de dire « faites-moi confiance » sans apporter de preuve tangible.',
    keywords: ['arnaque', 'sérieux', 'fiable', 'méfiance', 'peur']
  },
  {
    id: 'sit_10',
    number: 10,
    category: 'trust',
    categoryTitle: 'CONFIANCE et CRÉDIBILITÉ',
    title: 'Le client ne connaît pas la marque ou le vendeur',
    clientObjection: 'Je n\'ai jamais entendu parler de votre boutique auparavant.',
    sourceBook: 'Way of the Wolf',
    author: 'Jordan Belfort',
    strategy: 'Construire la certitude sur les 3 axes de Belfort : le produit, le vendeur (vous), et l\'entreprise.',
    scriptTemplate: 'Je m\'appelle {businessName}, nous sommes basés à {location}. Voici notre page avec plus de clients satisfaits, et voici mon contact direct sur lequel vous pouvez me joindre à tout moment après votre commande.',
    errorToAvoid: 'Ne rassurer que sur les qualités du produit en oubliant d\'incarner la confiance envers soi-même.',
    keywords: ['qui êtes vous', 'inconnu', 'marque', 'boutique', 'confiance']
  },
  {
    id: 'sit_11',
    number: 11,
    category: 'trust',
    categoryTitle: 'CONFIANCE et CRÉDIBILITÉ',
    title: 'Le client demande des avis clients avant de commander',
    clientObjection: 'Vous avez des avis ou des preuves de clients qui ont déjà acheté chez vous ?',
    sourceBook: 'To Sell Is Human (Preuve Sociale)',
    author: 'Daniel Pink',
    strategy: 'Envoyer immédiatement 2 à 3 captures réelles de messages WhatsApp de clients satisfaits. La vitesse de réponse renforce elle-même la crédibilité.',
    scriptTemplate: 'Bien sûr ! Voici 3 retours récents de clients qui ont commandé {product} le mois dernier à Dakar. Regardez ce qu\'ils en disent.',
    errorToAvoid: 'Mettre plusieurs heures à envoyer les avis, ce qui laisse le doute s\'installer et le client partir voir ailleurs.',
    keywords: ['avis', 'témoignages', 'preuves', 'retours', 'photos clients']
  },
  {
    id: 'sit_12',
    number: 12,
    category: 'trust',
    categoryTitle: 'CONFIANCE et CRÉDIBILITÉ',
    title: 'Le client craint que le produit livré soit différent de la photo',
    clientObjection: 'J\'ai peur de recevoir quelque chose de différent de la belle photo sur WhatsApp.',
    sourceBook: '$100M Offers (Garantie inversée du risque)',
    author: 'Alex Hormozi',
    strategy: 'Proposer une garantie forte qui transfère 100% du risque sur le vendeur : vérification à la livraison, échange immédiat ou reprise sans discussion.',
    scriptTemplate: 'Si {product} ne correspond pas exactement à ce que vous voyez sur nos photos et vidéos, vous ne payez rien et le livreur le reprend immédiatement sans discussion.',
    errorToAvoid: 'Minimiser la crainte du client au lieu d\'apporter une garantie contractuelle, concrète et écrite.',
    keywords: ['photo', 'différent', 'qualité', 'conforme', 'mauvaise surprise']
  },
  {
    id: 'sit_13',
    number: 13,
    category: 'trust',
    categoryTitle: 'CONFIANCE et CRÉDIBILITÉ',
    title: 'Vente via WhatsApp à un client qui n\'a jamais acheté en ligne',
    clientObjection: 'C\'est la première fois que je commande sur WhatsApp, je ne sais pas comment ça marche.',
    sourceBook: 'The Psychology of Selling (Small Steps Commitment)',
    author: 'Brian Tracy',
    strategy: 'Réduire l\'inconnu par micro-engagements progressifs : ne pas demander d\'argent tout de suite, demander juste le quartier pour vérifier la livraison.',
    scriptTemplate: 'C\'est très simple, rassurez-vous ! Avant de parler paiement, dites-moi juste dans quel quartier vous êtes à {location} pour que je vérifie qu\'on livre bien chez vous ?',
    errorToAvoid: 'Exiger le paiement dès le premier échange, ce qui active immédiatement la méfiance.',
    keywords: ['première fois', 'débutant', 'en ligne', 'comment faire', 'whatsapp']
  },
  {
    id: 'sit_14',
    number: 14,
    category: 'trust',
    categoryTitle: 'CONFIANCE et CRÉDIBILITÉ',
    title: 'Le client a été arnaqué par un autre vendeur avant vous',
    clientObjection: 'La dernière fois j\'ai envoyé de l\'argent sur Wave et le gars m\'a bloqué !',
    sourceBook: 'Never Split the Difference (Labelling)',
    author: 'Chris Voss',
    strategy: 'Étiquetage émotionnel (Labelling) : nommer explicitement la douleur et la méfiance du client pour désamorcer l\'émotion avant de vendre quoi que ce soit.',
    scriptTemplate: 'On dirait que vous avez eu une très mauvaise expérience avant et que vous êtes prudent maintenant, c\'est tout à fait normal. Voici justement comment chez {businessName} nous fonctionnons différemment pour vous protéger...',
    errorToAvoid: 'Ignorer l\'émotion exprimée et enchaîner directement sur l\'argumentaire produit.',
    keywords: ['arnaqué', 'bloqué', 'mauvaise expérience', 'vol', 'méfiance']
  },

  // --- 3. Le client HÉSITE / veut "réfléchir" (Situations 15 à 20) ---
  {
    id: 'sit_15',
    number: 15,
    category: 'hesitation',
    categoryTitle: 'Le client HÉSITE / veut "réfléchir"',
    title: '"Je vais réfléchir et je reviens vers vous"',
    clientObjection: 'Merci, je vais réfléchir un peu et je vous ferai signe.',
    sourceBook: 'Closing the Sale',
    author: 'Zig Ziglar',
    strategy: 'Le Ziglar Close : ne jamais accepter ce refus poli tel quel. Poser la question qui isole la vraie raison derrière l\'hésitation.',
    scriptTemplate: 'Bien sûr, c\'est important de bien réfléchir. Juste pour m\'aider à mieux comprendre : qu\'est-ce qui vous fait hésiter précisément — le prix de {price}, le produit lui-même, ou le délai de livraison ?',
    errorToAvoid: 'Dire « d\'accord prenez votre temps » et laisser partir le prospect sans avoir identifié le vrai frein.',
    keywords: ['réfléchir', 'reviens', 'faire signe', 'plus tard', 'voir']
  },
  {
    id: 'sit_16',
    number: 16,
    category: 'hesitation',
    categoryTitle: 'Le client HÉSITE / veut "réfléchir"',
    title: 'Le client dit vouloir "comparer avec d\'autres offres"',
    clientObjection: 'Je vais d\'abord faire le tour du marché ou voir d\'autres pages avant de décider.',
    sourceBook: 'SPIN Selling',
    author: 'Neil Rackham',
    strategy: 'Poser une Implication Question pour lui faire réaliser le coût et le risque du délai avant qu\'il parte comparer.',
    scriptTemplate: 'Je comprends. Juste une chose à garder en tête : le stock de {product} à {price} est très limité — si vous revenez dans une semaine, est-ce que ce sera grave pour vous si ce modèle n\'est plus disponible ?',
    errorToAvoid: 'Créer une fausse urgence grotesque et non vérifiable qui détruit la confiance.',
    keywords: ['comparer', 'tour', 'autres offres', 'marché', 'ailleurs']
  },
  {
    id: 'sit_17',
    number: 17,
    category: 'hesitation',
    categoryTitle: 'Le client HÉSITE / veut "réfléchir"',
    title: 'Le client veut "demander l\'avis de son mari/sa femme/sa famille"',
    clientObjection: 'Je dois d\'abord montrer la photo à mon mari / ma femme pour avoir son accord.',
    sourceBook: 'Way of the Wolf',
    author: 'Jordan Belfort',
    strategy: 'Faire du décideur absent un allié : proposer d\'inclure directement cette personne dans l\'échange pour ne pas perdre le momentum.',
    scriptTemplate: 'Excellente idée ! Voulez-vous que je vous envoie directement une vidéo courte ou qu\'on l\'inclue sur WhatsApp pour qu\'on règle ça ensemble maintenant pendant qu\'on est dessus ?',
    errorToAvoid: 'Laisser le prospect partir seul convaincre un tiers sans outils — le taux de conversion chute lourdement.',
    keywords: ['mari', 'femme', 'famille', 'proche', 'avis']
  },
  {
    id: 'sit_18',
    number: 18,
    category: 'hesitation',
    categoryTitle: 'Le client HÉSITE / veut "réfléchir"',
    title: 'Silence prolongé après l\'annonce du prix',
    clientObjection: '(L\'utilisateur a lu le tarif sur WhatsApp et ne répond plus depuis 30 minutes).',
    sourceBook: 'Never Split the Difference',
    author: 'Chris Voss',
    strategy: 'Utiliser le silence stratégique. Ne jamais combler le vide par une justification fébrile ou une remise précipitée.',
    scriptTemplate: '(Rester silencieux quelques heures après avoir annoncé le prix, puis envoyer :) « Je me disais que le montant de {price} vous a peut-être surpris — dites-moi ce qui bloque, nous pouvons trouver une solution ensemble. »',
    errorToAvoid: 'Combler le silence 2 minutes après en s\'excusant ou en baissant le prix sans qu\'on ne vous ait rien demandé.',
    keywords: ['silence', 'vu', 'bleu', 'sans réponse', 'prix']
  },
  {
    id: 'sit_19',
    number: 19,
    category: 'hesitation',
    categoryTitle: 'Le client HÉSITE / veut "réfléchir"',
    title: 'Le client dit "ce n\'est pas le bon moment"',
    clientObjection: 'Franchement ce n\'est pas le bon moment pour moi actuellement.',
    sourceBook: 'The Psychology of Selling',
    author: 'Brian Tracy',
    strategy: 'Distinguer une vraie contrainte personnelle d\'une objection polie via une question directe de clarification.',
    scriptTemplate: 'Je comprends parfaitement. Est-ce que c\'est une question de timing financier personnel, ou est-ce qu\'il y a un doute sur l\'efficacité de {product} que je peux éclaircir pour vous ?',
    errorToAvoid: 'Accepter l\'objection au premier degré sans chercher à savoir ce qu\'elle dissimule.',
    keywords: ['pas le moment', 'mauvais timing', 'actuellement', 'plus tard']
  },
  {
    id: 'sit_20',
    number: 20,
    category: 'hesitation',
    categoryTitle: 'Le client HÉSITE / veut "réfléchir"',
    title: 'Le client teste plusieurs vendeurs en même temps sans engagement',
    clientObjection: 'D\'accord j\'ai vu, j\'attends les retours d\'autres boutiques aussi.',
    sourceBook: '$100M Offers (Urgence & Rareté légitimes)',
    author: 'Alex Hormozi',
    strategy: 'Créer une raison tangible de choisir maintenant : bonus livraison offerte ou petit cadeau réservé aux confirmations du jour.',
    scriptTemplate: 'Le bonus livraison offerte pour {product} est valable uniquement pour les commandes validées aujourd\'hui avant le départ des livreurs, ensuite il y aura les frais habituels. Vous souhaitez qu\'on vous bloque la place ?',
    errorToAvoid: 'Utiliser une fausse urgence répétitive que le client voit réapparaître tous les jours.',
    keywords: ['teste', 'plusieurs vendeurs', 'en même temps', 'boutiques']
  },

  // --- 4. Objections liées au TIMING (Situations 21 à 25) ---
  {
    id: 'sit_21',
    number: 21,
    category: 'timing',
    categoryTitle: 'Objections liées au TIMING',
    title: '"Je repasserai la semaine prochaine"',
    clientObjection: 'Gardez ça pour moi, je repasse la semaine prochaine pour acheter.',
    sourceBook: 'Closing the Sale (Assumptive Close)',
    author: 'Zig Ziglar',
    strategy: 'Le closing par présomption : agir comme si l\'achat était acté en fixant les modalités concrètes de réservation par acompte.',
    scriptTemplate: 'Pas de souci ! Pendant que j\'ai du stock sur {product}, je vous le mets de côté à votre nom — vous confirmez juste avec un petit acompte de 1 000 FCFA sur Wave pour bloquer la pièce.',
    errorToAvoid: 'Laisser un « peut-être plus tard » sans aucune action concrète — le client s\'évapore dans 90% des cas.',
    keywords: ['semaine prochaine', 'repasserai', 'attendre', 'plus tard']
  },
  {
    id: 'sit_22',
    number: 22,
    category: 'timing',
    categoryTitle: 'Objections liées au TIMING',
    title: 'Client qui attend son salaire / sa prochaine rentrée d\'argent',
    clientObjection: 'J\'attends la fin du mois / le virement de mon salaire pour prendre ça.',
    sourceBook: 'The Psychology of Selling',
    author: 'Brian Tracy',
    strategy: 'Proposer une réservation avec un acompte symbolique (ex: 2 000 FCFA) pour garder l\'engagement psychologique actif.',
    scriptTemplate: 'On peut tout à fait réserver {product} avec juste 2 000 FCFA maintenant par Wave, et le livreur passera dès que votre salaire est tombé le 30 ! Comme ça vous êtes prioritaire.',
    errorToAvoid: 'Ne rien proposer entre « payer tout maintenant » et « revenir plus tard » — l\'acompte est le pont parfait.',
    keywords: ['salaire', 'fin du mois', 'rentrée', 'virement', 'sous']
  },
  {
    id: 'sit_23',
    number: 23,
    category: 'timing',
    categoryTitle: 'Objections liées au TIMING',
    title: 'Le client dit vouloir attendre une promotion',
    clientObjection: 'J\'attends les soldes ou la prochaine promo de Tabaski/Korité.',
    sourceBook: '$100M Offers',
    author: 'Alex Hormozi',
    strategy: 'Comparer le coût d\'attente (temps perdu sans le bénéfice) au gain minime de la promo espérée.',
    scriptTemplate: 'La prochaine promo, ce sera peut-être 1 000 FCFA de moins dans 2 mois. Mais si vous utilisez {product} dès aujourd\'hui, vous gagnez 2 mois de résultats et de confort. Qu\'est-ce qui a le plus de valeur pour vous ?',
    errorToAvoid: 'Dénigrer l\'envie d\'économiser au lieu de la reformuler en coût d\'opportunité mesurable.',
    keywords: ['promotion', 'soldes', 'fête', 'tabaski', 'attendre promo']
  },
  {
    id: 'sit_24',
    number: 24,
    category: 'timing',
    categoryTitle: 'Objections liées au TIMING',
    title: 'Vente B2B où le décideur veut "revoir ça au prochain trimestre"',
    clientObjection: 'Recontactez-moi au prochain trimestre, on a gelé les budgets pour l\'instant.',
    sourceBook: 'SPIN Selling',
    author: 'Neil Rackham',
    strategy: 'Need-Payoff Question : ancrer la perte financière du report dans le présent.',
    scriptTemplate: 'Si notre solution vous permet d\'économiser ou de générer 300 000 FCFA par mois, combien cela vous coûte-t-il réellement si nous attendons 3 mois de plus avant de commencer ?',
    errorToAvoid: 'Accepter passivement le report sans fixer immédiatement une date et une heure de rendez-vous de suivi.',
    keywords: ['trimestre', 'b2b', 'budget gelé', 'prochainement', 'décideur']
  },
  {
    id: 'sit_25',
    number: 25,
    category: 'timing',
    categoryTitle: 'Objections liées au TIMING',
    title: 'Le prospect ne répond plus après plusieurs messages ("ghosting")',
    clientObjection: '(Le client a cessé de répondre après avoir demandé des informations).',
    sourceBook: 'Never Split the Difference ("That\'s right" close)',
    author: 'Chris Voss',
    strategy: 'Le message de désengagement élégant : reformuler avec empathie la raison probable du silence et proposer de clore le dossier.',
    scriptTemplate: 'J\'imagine que vous êtes peut-être passé à autre chose ou que le moment n\'était pas le bon — dites-moi simplement si je dois clore votre dossier de mon côté ? (Provoque un sursaut de réponse immédiat).',
    errorToAvoid: 'Envoyer en boucle « vous êtes toujours intéressé ? » qui agace et reste ignoré dans 95% des cas.',
    keywords: ['ghosting', 'ne répond plus', 'silence', 'relance', 'abandon']
  },

  // --- 5. Le client COMPARE avec la CONCURRENCE (Situations 26 à 30) ---
  {
    id: 'sit_26',
    number: 26,
    category: 'competition',
    categoryTitle: 'Le client COMPARE avec la CONCURRENCE',
    title: '"Chez [concurrent], c\'est moins cher"',
    clientObjection: 'Chez X boutique, ils vendent la même chose à un meilleur tarif.',
    sourceBook: '$100M Offers',
    author: 'Alex Hormozi',
    strategy: 'Rediriger vers la différence d\'offre globale (le Grand Slam Offer) : garanties, rapidité, SAV, pièces de rechange.',
    scriptTemplate: 'Est-ce qu\'ils vous offrent aussi la garantie remboursement intégral et le support après-vente WhatsApp inclus en cas de souci ? Si non, on ne compare pas la même offre.',
    errorToAvoid: 'Baigner dans la guerre des prix en baissant son tarif au lieu de souligner les atouts de son service.',
    keywords: ['concurrent', 'boutique', 'moins cher', 'prix', 'comparaison']
  },
  {
    id: 'sit_27',
    number: 27,
    category: 'competition',
    categoryTitle: 'Le client COMPARE avec la CONCURRENCE',
    title: '"J\'ai vu la même chose sur AliExpress / Alibaba moins cher"',
    clientObjection: 'Sur AliExpress ça coûte trois fois moins cher.',
    sourceBook: 'The Psychology of Selling',
    author: 'Brian Tracy',
    strategy: 'Valoriser l\'immédiateté, l\'absence de douane et le SAV local physique garanti.',
    scriptTemplate: 'C\'est possible, mais vous l\'aurez dans 3 à 4 semaines minimum avec le risque de blocage en douane et aucune garantie si le colis arrive cassé. Ici vous l\'avez demain chez vous à {location}, vérifié et garanti avec SAV local.',
    errorToAvoid: 'Critiquer la qualité générale des produits importés, ce qui paraît malhonnête.',
    keywords: ['aliexpress', 'alibaba', 'chine', 'commande en ligne', 'délai']
  },
  {
    id: 'sit_28',
    number: 28,
    category: 'competition',
    categoryTitle: 'Le client COMPARE avec la CONCURRENCE',
    title: 'Le concurrent propose une livraison gratuite que vous ne pouvez pas égaler',
    clientObjection: 'Eux ils livrent gratuitement, vous vous faites payer 2 000 FCFA de livraison.',
    sourceBook: 'To Sell Is Human (Framing / Cadrage)',
    author: 'Daniel Pink',
    strategy: 'Recadrer le coût de livraison comme un investissement dans la rapidité et la vérification préalable.',
    scriptTemplate: 'La livraison n\'est pas gratuite chez nous, mais nos livreurs sont 2x plus rapides et vous pouvez vérifier le colis tranquillement avant de payer — au final, c\'est cette sécurité qui compte le plus, n\'est-ce pas ?',
    errorToAvoid: 'Tenter de s\'aligner à perte sur la livraison gratuite au détriment de sa rentabilité.',
    keywords: ['livraison gratuite', 'frais', 'livreur', 'frais de port']
  },
  {
    id: 'sit_29',
    number: 29,
    category: 'competition',
    categoryTitle: 'Le client COMPARE avec la CONCURRENCE',
    title: 'Client fidèle d\'un concurrent qui teste votre offre "pour voir"',
    clientObjection: 'J\'achète d\'habitude chez Y, mais je voulais voir ce que vous proposez.',
    sourceBook: 'Way of the Wolf',
    author: 'Jordan Belfort',
    strategy: 'Vendre la certitude sur VOUS (le service client et la relation) : inviter à tester sur une seule commande.',
    scriptTemplate: 'Je comprends tout à fait que vous ayez vos habitudes. Donnez-moi l\'opportunité d\'une seule commande pour comparer l\'expérience globale et la rapidité — pas juste le produit.',
    errorToAvoid: 'Attaquer la marque concurrente, ce qui braque le client par fierté.',
    keywords: ['habitué', 'client fidèle', 'concurrent', 'tester', 'essayer']
  },
  {
    id: 'sit_30',
    number: 30,
    category: 'competition',
    categoryTitle: 'Le client COMPARE avec la CONCURRENCE',
    title: 'Négociation B2B où un concurrent propose un contrat moins cher',
    clientObjection: 'Votre concurrent nous propose une prestation similaire 20% moins chère.',
    sourceBook: 'SPIN Selling',
    author: 'Neil Rackham',
    strategy: 'Problem & Implication Questions pour faire émerger les risques et coûts cachés d\'un prestataire au rabais.',
    scriptTemplate: 'Quels sont vos recours concrets aujourd\'hui si un délai n\'est pas respecté chez eux ? Et quel impact financier cela a-t-il sur votre chiffre d\'affaires si cela arrive une seule fois par trimestre ?',
    errorToAvoid: 'Se focaliser uniquement sur le prix facial du contrat sans faire ressortir les défaillances de l\'offre concurrente.',
    keywords: ['b2b', 'contrat', 'appel d\'offres', 'moins cher', 'prestation']
  },

  // --- 6. Objections liées au PRODUIT ou au BESOIN (Situations 31 à 35) ---
  {
    id: 'sit_31',
    number: 31,
    category: 'product_need',
    categoryTitle: 'Objections liées au PRODUIT ou au BESOIN',
    title: '"Je ne suis pas sûr que ce produit soit fait pour moi"',
    clientObjection: 'Je ne sais pas si ça va vraiment convenir à ma situation.',
    sourceBook: 'SPIN Selling',
    author: 'Neil Rackham',
    strategy: 'Poser des questions de situation pour comprendre l\'usage exact et orienter avec précision vers le bon modèle.',
    scriptTemplate: 'Dites-moi comment vous comptez utiliser {product} au quotidien... D\'accord, dans ce cas précis, c\'est exactement pour ce genre d\'usage que ce modèle a été pensé.',
    errorToAvoid: 'Dérouler un argumentaire générique sans écouter les besoins spécifiques exprimés.',
    keywords: ['pour moi', 'convient', 'utile', 'besoin', 'doute']
  },
  {
    id: 'sit_32',
    number: 32,
    category: 'product_need',
    categoryTitle: 'Objections liées au PRODUIT ou au BESOIN',
    title: 'Le client doute de la qualité d\'un produit sans marque connue',
    clientObjection: 'Ce n\'est pas une grande marque, est-ce que ça va durer ?',
    sourceBook: '$100M Offers',
    author: 'Alex Hormozi',
    strategy: 'Compenser le manque de notoriété par une garantie écrite de 30 jours et des vidéos d\'utilisation réelles.',
    scriptTemplate: 'Je comprends le doute sur la marque. Voici une vidéo réelle d\'utilisation chez nous à {location}, et si {product} ne tient pas 30 jours, c\'est remplacement ou remboursement intégral garanti.',
    errorToAvoid: 'Éviter le sujet de la marque au lieu de le désamorcer franchement avec une garantie en béton.',
    keywords: ['marque', 'chinois', 'sans marque', 'qualité', 'durabilité']
  },
  {
    id: 'sit_33',
    number: 33,
    category: 'product_need',
    categoryTitle: 'Objections liées au PRODUIT ou au BESOIN',
    title: 'Le client pense ne pas avoir vraiment besoin du produit maintenant',
    clientObjection: 'C\'est joli mais je peux m\'en passer pour l\'instant.',
    sourceBook: 'To Sell Is Human (Question Pitch)',
    author: 'Daniel Pink',
    strategy: 'Le Question Pitch : transformer l\'argument en question qui amène le prospect à se convaincre lui-même.',
    scriptTemplate: 'Est-ce que gagner 1h de temps chaque jour grâce à {product} changerait quelque chose dans votre organisation cette semaine ?',
    errorToAvoid: 'Asséner des vérités péremptoires (« vous en avez besoin ! ») plutôt que poser une question engageante.',
    keywords: ['pas besoin', 's\'en passer', 'accessoire', 'superflu']
  },
  {
    id: 'sit_34',
    number: 34,
    category: 'product_need',
    categoryTitle: 'Objections liées au PRODUIT ou au BESOIN',
    title: 'Le client a déjà un produit similaire et ne voit pas la plus-value',
    clientObjection: 'J\'ai déjà quelque chose qui ressemble à ça chez moi.',
    sourceBook: 'SPIN Selling',
    author: 'Neil Rackham',
    strategy: 'Identifier la faille ou frustration du produit actuel pour y loger la valeur unique du vôtre.',
    scriptTemplate: 'Qu\'est-ce qui vous déçoit ou vous manque le plus avec ce que vous utilisez actuellement ? (Bâtir l\'argument uniquement sur cette réponse).',
    errorToAvoid: 'Comparer les caractéristiques ligne par ligne au lieu de cibler la frustration réelle du client.',
    keywords: ['déjà', 'similaire', 'pareil', 'chez moi']
  },
  {
    id: 'sit_35',
    number: 35,
    category: 'product_need',
    categoryTitle: 'Objections liées au PRODUIT ou au BESOIN',
    title: 'Le client craint que le produit soit trop technique / compliqué',
    clientObjection: 'Ça a l\'air compliqué à installer ou utiliser pour moi.',
    sourceBook: '$100M Offers (Réduction de l\'effort perçu)',
    author: 'Alex Hormozi',
    strategy: 'Réduire l\'effort perçu au strict minimum : inclure un tutoriel vidéo de 2 minutes et une assistance WhatsApp directe.',
    scriptTemplate: 'Vous n\'avez rien de compliqué à configurer : je vous envoie un tuto vidéo de 2 minutes sur WhatsApp dès que vous recevez {product}, et je reste joignable par message si vous avez la moindre question.',
    errorToAvoid: 'Rassurer superficiellement en disant « c\'est très simple » sans apporter la preuve de l\'accompagnement.',
    keywords: ['compliqué', 'technique', 'difficile', 'installation', 'peur']
  },

  // --- 7. Closing en VENTE À DISTANCE (WhatsApp, DM, téléphone) (Situations 36 à 41) ---
  {
    id: 'sit_36',
    number: 36,
    category: 'remote_whatsapp',
    categoryTitle: 'VENTE À DISTANCE (WhatsApp & DM)',
    title: 'Le prospect DM "c\'est combien ?" sans autre contexte',
    clientObjection: 'Prix svp ? / C\'est combien ?',
    sourceBook: 'To Sell Is Human',
    author: 'Daniel Pink',
    strategy: 'Ne JAMAIS donner le prix sec sans question de qualification, sinon le prospect fuit pour comparer 10 autres prix.',
    scriptTemplate: 'Bonjour ! C\'est {price} la version standard avec livraison rapide à {location}. Vous cherchez {product} pour un usage personnel ou c\'est pour offrir ?',
    errorToAvoid: 'Répondre juste « 5 000 FCFA » — le taux de conversion chute immédiatement de 80%.',
    keywords: ['prix svp', 'combien', 'tarif', 'dm', 'whatsapp']
  },
  {
    id: 'sit_37',
    number: 37,
    category: 'remote_whatsapp',
    categoryTitle: 'VENTE À DISTANCE (WhatsApp & DM)',
    title: 'Le client envoie un emoji ✅ ou "ok intéressé" mais ne finalise pas',
    clientObjection: '✅ / D\'accord je suis intéressé.',
    sourceBook: 'Closing the Sale',
    author: 'Zig Ziglar',
    strategy: 'Passer immédiatement à la question de closing pratique (logistique : quartier, heure, couleur) sans attendre de confirmation verbale.',
    scriptTemplate: 'Parfait ! Vous êtes dans quel quartier pour la livraison à {location}, et vous préférez quelle couleur pour {product} ?',
    errorToAvoid: 'Redemander « vous confirmez votre commande ? » ce qui redonne une porte de sortie au client indécis.',
    keywords: ['ok', 'intéressé', 'emoji', 'd\'accord', 'suite']
  },
  {
    id: 'sit_38',
    number: 38,
    category: 'remote_whatsapp',
    categoryTitle: 'VENTE À DISTANCE (WhatsApp & DM)',
    title: 'Le prospect ne répond plus après avoir reçu le prix',
    clientObjection: '(Après avoir reçu le prix de 15 000 FCFA, le prospect ne répond plus depuis 2 heures).',
    sourceBook: 'Never Split the Difference',
    author: 'Chris Voss',
    strategy: 'Relancer avec empathie tactique en nommant l\'obstacle supposé pour déculpabiliser le client.',
    scriptTemplate: 'Je me disais que le tarif de {price} vous a peut-être surpris — dites-moi ce qui bloque, nous sommes flexibles sur la livraison ou les modalités pour vous arranger !',
    errorToAvoid: 'Enchaîner les relances froides du type « vous êtes toujours là ? » qui ne fonctionnent jamais.',
    keywords: ['silence après prix', 'ne répond plus', 'relance', 'bloqué']
  },
  {
    id: 'sit_39',
    number: 39,
    category: 'remote_whatsapp',
    categoryTitle: 'VENTE À DISTANCE (WhatsApp & DM)',
    title: 'Plusieurs prospects commentent en même temps sous une publication Facebook/TikTok',
    clientObjection: 'Prix en comm ! / Intéressé ! / Info svp !',
    sourceBook: '$100M Leads (Vitesse de réponse)',
    author: 'Alex Hormozi',
    strategy: 'Automatiser la prise de contact en moins de 5 minutes pour capter le prospect pendant qu\'il regarde son fil.',
    scriptTemplate: 'Merci beaucoup pour votre message ! Je viens de vous envoyer toutes les photos et les tarifs de {product} en message privé. Cliquez ici pour échanger directement sur WhatsApp : {whatsappNumber}',
    errorToAvoid: 'Attendre la fin de journée pour répondre d\'un coup — 70% des prospects auront déjà commandé ailleurs.',
    keywords: ['commentaires', 'facebook', 'tiktok', 'story', 'affluence']
  },
  {
    id: 'sit_40',
    number: 40,
    category: 'remote_whatsapp',
    categoryTitle: 'VENTE À DISTANCE (WhatsApp & DM)',
    title: 'Le client demande à payer après réception uniquement (paiement à la livraison)',
    clientObjection: 'Moi je paie seulement quand le livreur est là, pas d\'avance Wave.',
    sourceBook: 'The Psychology of Selling (Le pied dans la porte)',
    author: 'Brian Tracy',
    strategy: 'Sécuriser un mini acompte symbolique (500 ou 1 000 FCFA) pour filtrer les faux clients et couvrir les frais du livreur.',
    scriptTemplate: 'Pas de souci pour régler le solde à la livraison ! Nous demandons juste un petit acompte de 1 000 FCFA par Wave pour valider la feuille de route du livreur et bloquer {product} à votre nom.',
    errorToAvoid: 'Accepter des commandes lointaines sans aucun acompte — le taux de faux bonds et de refus à la livraison explose.',
    keywords: ['paiement livraison', 'espèces', 'réception', 'sans avance', 'faux bond']
  },
  {
    id: 'sit_41',
    number: 41,
    category: 'remote_whatsapp',
    categoryTitle: 'VENTE À DISTANCE (WhatsApp & DM)',
    title: 'Négociation de prix par message avec un client qui marchande très fort',
    clientObjection: 'Donnez-moi ça à 8 000 FCFA sinon je laisse ! (Le produit coûte 12 000 FCFA).',
    sourceBook: 'Never Split the Difference (Ancrage extrême)',
    author: 'Chris Voss',
    strategy: 'Ne jamais accepter la première contre-offre. Proposer un dégroupage d\'options pour justifier le tarif.',
    scriptTemplate: 'Le pack complet avec tous les accessoires et la livraison express est à {price}. Si vous souhaitez juste l\'article essentiel sans le coffret cadeau, on peut descendre à [prix intermédiaire]. Vous préférez laquelle ?',
    errorToAvoid: 'Céder par petits paliers successifs sans retirer aucun avantage, ce qui encourage le client à marchander encore plus.',
    keywords: ['marchandage fort', 'ultimatum prix', 'dernière offre', 'waagnil']
  },

  // --- 8. Closing en NÉGOCIATION à fort enjeu (B2B, gros clients) (Situations 42 à 46) ---
  {
    id: 'sit_42',
    number: 42,
    category: 'b2b',
    categoryTitle: 'NÉGOCIATION à fort enjeu (B2B & Grands comptes)',
    title: 'Présentation à un décideur qui perd rapidement son attention',
    clientObjection: 'Allez vite s\'il vous plaît, je n\'ai que 5 minutes avant ma prochaine réunion.',
    sourceBook: 'Pitch Anything (Méthode STRONG)',
    author: 'Oren Klaff',
    strategy: 'Capter le cerveau primitif (« cerveau croco ») avec un élément de tension ou un problème chiffré avant tout historique d\'entreprise.',
    scriptTemplate: 'Avant de vous montrer les chiffres, laissez-moi vous expliquer en 60 secondes le problème à 10 millions de FCFA que personne dans votre secteur n\'a encore résolu à Dakar.',
    errorToAvoid: 'Commencer par un historique pompeux de son entreprise — vous perdez l\'écoute en moins de 90 secondes.',
    keywords: ['b2b', 'pressé', '5 minutes', 'décideur', 'attention']
  },
  {
    id: 'sit_43',
    number: 43,
    category: 'b2b',
    categoryTitle: 'NÉGOCIATION à fort enjeu (B2B & Grands comptes)',
    title: 'Le décideur essaie de reprendre le contrôle de la négociation ("cadre de pouvoir")',
    clientObjection: 'Expliquez-moi rapidement pourquoi je devrais travailler avec vous plutôt qu\'avec mes prestataires actuels.',
    sourceBook: 'Pitch Anything (Frame Control)',
    author: 'Oren Klaff',
    strategy: 'Contrôle du cadre : ne jamais supplier l\'attention. Créer une légère tension constructive pour rééquilibrer le respect mutuel.',
    scriptTemplate: 'Je comprends que votre temps est précieux — le nôtre l\'est tout autant, nous avons deux autres rendez-vous avec des acteurs majeurs cette semaine. Allons droit à l\'essentiel pour voir si une collaboration fait réellement sens.',
    errorToAvoid: 'Prendre une posture de quémandeur (« j\'espère vraiment que notre offre va vous séduire ») qui vous décrédibilise immédiatement.',
    keywords: ['cadre', 'pouvoir', 'rapport de force', 'b2b', 'respect']
  },
  {
    id: 'sit_44',
    number: 44,
    category: 'b2b',
    categoryTitle: 'NÉGOCIATION à fort enjeu (B2B & Grands comptes)',
    title: 'Le client B2B veut un contrat très long sans engagement clair de sa part',
    clientObjection: 'Nous voulons des prix bloqués sur 3 ans sans garantie de volume d\'achat.',
    sourceBook: 'Never Split the Difference',
    author: 'Chris Voss',
    strategy: 'Utiliser les questions calibrées (« Comment », « De quelle manière ») pour faire réfléchir l\'interlocuteur à l\'incohérence de sa demande.',
    scriptTemplate: 'Comment pouvons-nous vous garantir cette stabilité tarifaire sans qu\'aucune des deux entreprises ne soit pénalisée en cas d\'évolution des cours du marché ?',
    errorToAvoid: 'Opposer un « non » brutal qui bloque les négociations.',
    keywords: ['b2b', 'contrat long', 'engagement', 'tarifs bloqués']
  },
  {
    id: 'sit_45',
    number: 45,
    category: 'b2b',
    categoryTitle: 'NÉGOCIATION à fort enjeu (B2B & Grands comptes)',
    title: 'Négociation où l\'autre partie utilise le silence comme pression',
    clientObjection: 'Votre devis est vraiment très au-dessus de notre budget. (Silence lourd de 20 secondes).',
    sourceBook: 'Never Split the Difference',
    author: 'Chris Voss',
    strategy: 'Utiliser le Mirroring (répéter les 2 ou 3 derniers mots) pour relancer l\'autre sans faire la moindre concession spontanée.',
    scriptTemplate: 'Vendeur : « Au-dessus de votre budget ? » (Puis silence total, laisser le client s\'expliquer et dévoiler ses contraintes).',
    errorToAvoid: 'Combler le silence en baissant spontanément le prix par panique de perdre le deal.',
    keywords: ['silence', 'pression', 'miroir', 'mirroring', 'b2b']
  },
  {
    id: 'sit_46',
    number: 46,
    category: 'b2b',
    categoryTitle: 'NÉGOCIATION à fort enjeu (B2B & Grands comptes)',
    title: 'Toutes les conditions sont validées mais la signature du contrat traîne',
    clientObjection: 'Oui tout est bon, nous allons signer sous peu dès que la direction valide.',
    sourceBook: 'Closing the Sale (Now or Never Close)',
    author: 'Zig Ziglar',
    strategy: 'Donner une raison légitime et calendaire d\'agir immédiatement (créneau d\'équipe, tarif fin de mois, approvisionnement).',
    scriptTemplate: 'Pour pouvoir bloquer notre équipe et démarrer la mise en œuvre avant la fin du mois, la signature doit intervenir avant vendredi 17h — sinon le créneau basculera automatiquement sur le mois prochain.',
    errorToAvoid: 'Laisser un contrat validé flotter sans date butoir précise.',
    keywords: ['signature', 'traîne', 'direction', 'validation', 'now or never']
  },

  // --- 9. Gestion du SILENCE et du RAPPORT DE FORCE (Situations 47 à 50) ---
  {
    id: 'sit_47',
    number: 47,
    category: 'power_dynamics',
    categoryTitle: 'SILENCE et RAPPORT DE FORCE',
    title: 'Le client devient agressif ou impatient pendant la négociation',
    clientObjection: 'Vous êtes trop lents ! Vos concurrents répondent plus vite et c\'est n\'importe quoi !',
    sourceBook: 'Never Split the Difference (Labelling négatif)',
    author: 'Chris Voss',
    strategy: 'Labelling négatif : nommer l\'émotion négative avant qu\'elle n\'explose pour la neutraliser instantanément.',
    scriptTemplate: 'On dirait que cette situation vous frustre énormément et que nous vous avons fait perdre du temps. Dites-moi exactement ce qui s\'est passé pour que je règle ça immédiatement pour vous.',
    errorToAvoid: 'Répondre par de la justification défensive ou s\'énerver en retour.',
    keywords: ['agressif', 'énervé', 'frustré', 'colère', 'impatient']
  },
  {
    id: 'sit_48',
    number: 48,
    category: 'power_dynamics',
    categoryTitle: 'SILENCE et RAPPORT DE FORCE',
    title: 'Le client pose un ultimatum ("c\'est ce prix ou rien")',
    clientObjection: 'C\'est 10 000 FCFA à prendre ou à laisser, sinon j\'annule tout !',
    sourceBook: 'Never Split the Difference',
    author: 'Chris Voss',
    strategy: 'Ne pas dire oui ni non. Renvoyer la responsabilité de la solution à l\'autre partie via une question calibrée.',
    scriptTemplate: 'Comment voulez-vous que j\'accepte ce montant et que je reste capable de vous livrer la qualité et le service irréprochable que vous attendez de nous ?',
    errorToAvoid: 'Céder instantanément à l\'ultimatum par peur, ce qui détruit tout respect pour les transactions futures.',
    keywords: ['ultimatum', 'prendre ou laisser', 'dernier prix', 'force']
  },
  {
    id: 'sit_49',
    number: 49,
    category: 'power_dynamics',
    categoryTitle: 'SILENCE et RAPPORT DE FORCE',
    title: 'Le client enchaîne plusieurs objections d\'affilée pour vous déstabiliser',
    clientObjection: 'Trop cher, livraison trop longue, et en plus la couleur ne me plaît pas trop...',
    sourceBook: 'Way of the Wolf',
    author: 'Jordan Belfort',
    strategy: 'Garder un ton calme, posé et une posture inébranlable. Traiter les objections une par une sans jamais accélérer son débit de voix.',
    scriptTemplate: 'Je comprends vos remarques. Prenons les choses dans l\'ordre pour trouver ce qui vous convient le mieux : si on règle la question de la couleur en premier, qu\'est-ce que vous préférez ?',
    errorToAvoid: 'Montrer de la nervosité ou répondre précipitamment à tout en même temps.',
    keywords: ['plusieurs objections', 'déstabiliser', 'panique', 'calme']
  },
  {
    id: 'sit_50',
    number: 50,
    category: 'power_dynamics',
    categoryTitle: 'SILENCE et RAPPORT DE FORCE',
    title: 'Négociation dans l\'impasse où aucune des deux parties ne veut bouger',
    clientObjection: 'Nous sommes bloqués, aucun accord n\'est possible dans ces conditions.',
    sourceBook: 'Never Split the Difference (The Black Swan)',
    author: 'Chris Voss',
    strategy: 'Déterrer le « Cygne Noir » (Black Swan) : poser une question ouverte pour faire émerger une contrainte cachée ou un besoin inavoué.',
    scriptTemplate: 'Qu\'est-ce qui, si c\'était réglé ou ajusté aujourd\'hui, changerait absolument tout dans cette négociation pour vous ?',
    errorToAvoid: 'Répéter les mêmes arguments en boucle sans chercher l\'information cachée qui bloque la décision.',
    keywords: ['impasse', 'bloqué', 'black swan', 'désaccord', 'solution']
  }
];
