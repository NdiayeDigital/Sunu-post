/**
 * GUIDE DE RÉFÉRENCE OFFICIEL : PUBLICITÉS QUI CLOSENT
 * Al Amin Ecom — Facebook & Instagram Ads, WhatsApp Status, Reels & TikTok
 * Basé sur les meilleurs ouvrages de closing et de persuasion :
 * Zig Ziglar, Brian Tracy, Neil Rackham, Jordan Belfort, Chris Voss, Daniel Pink, Oren Klaff, Alex Hormozi.
 */

export interface AdPrinciple {
  number: number;
  title: string;
  sourceBook: string;
  author: string;
  concept: string;
  adApplication: string;
  concreteExample: string;
  ruleFormula?: string;
}

export interface AdBlock {
  blockNumber: number;
  name: string;
  role: string;
  inspiredBy: string;
  guidelines: string[];
  examples: string[];
}

export interface AdFormatTemplate {
  id: string;
  name: string;
  channelTarget: 'FACEBOOK_INSTA_ADS' | 'STORY_REEL_TIKTOK' | 'OFFER_FLASH' | 'RETARGETING_OBJECTION' | 'ORGANIC_ENGAGEMENT';
  channelLabel: string;
  whenToUse: string;
  inspiredBy: string;
  structure: {
    hook: string;
    body: string;
    transition?: string;
    solution: string;
    proof: string;
    objectionHandling: string;
    cta: string;
  };
  sampleText: string;
}

export interface ReadyMadeAdExample {
  id: string;
  category: 'PRODUCT_ECOMMERCE' | 'SERVICE_TRAINING' | 'RETARGETING_PRICE';
  title: string;
  targetSector: string;
  fullCopy: string;
  structureBreakdown: {
    hook: string;
    problem: string;
    solution: string;
    proof: string;
    objectionHandling: string;
    cta: string;
  };
  applicableChannels: string[];
}

export interface ChannelNorm {
  id: 'TIKTOK' | 'WHATSAPP' | 'FACEBOOK' | 'INSTAGRAM';
  name: string;
  badge: string;
  recommendedAspect: string;
  videoLength: string;
  hookTiming: string;
  textLimits: string;
  algorithmKey: string;
  bestPostingHoursSenegal: string[];
  proTips: string[];
  mistakesToAvoid: string[];
}

export interface TikTokAlgorithmInsight {
  rankingSignal: string;
  weight: 'CRITIQUE' | 'TRÈS ÉLEVÉ' | 'ÉLEVÉ';
  description: string;
  actionableTechnique: string;
  localApplicationSenegal: string;
}

// 1. LES 8 PRINCIPES FONDAMENTAUX
export const CLOSING_ADS_PRINCIPLES: AdPrinciple[] = [
  {
    number: 1,
    title: 'Le prix se justifie AVANT d’être annoncé',
    sourceBook: '$100M Offers',
    author: 'Alex Hormozi',
    concept: 'Une publicité qui close ne montre jamais le prix en premier. Elle construit d’abord la valeur perçue selon l’équation d’Hormozi : Valeur = (Résultat rêvé × Probabilité perçue) / (Délai × Effort). Chaque ligne de la pub doit augmenter le numérateur ou réduire le dénominateur.',
    adApplication: 'Dans une pub produit, commencer par le résultat concret pour le client, pas par les caractéristiques techniques. Le prix n’apparaît qu’après avoir empilé la valeur (bonus, garantie, urgence).',
    concreteExample: 'Au lieu de « Écouteurs sans fil à 12 000 FCFA », écrire : « Dites adieu aux câbles cassés et profitez de 20h d’autonomie avec un son cristallin dans les transports à Dakar. Livré en 48h avec garantie 7 jours — seulement 12 000 FCFA cette semaine. »',
    ruleFormula: 'Valeur = (Résultat rêvé × Certitude) ÷ (Délai d’attente × Effort d’utilisation)'
  },
  {
    number: 2,
    title: 'L’accroche doit capter le « cerveau reptilien » en 3 secondes',
    sourceBook: 'Pitch Anything',
    author: 'Oren Klaff',
    concept: 'Klaff explique que l’attention humaine est d’abord filtrée par une partie primitive du cerveau (crocodile brain) qui cherche la nouveauté, le danger ou le gain immédiat. Une accroche molle ou générique (« Découvrez notre nouveau produit ») est ignorée en une fraction de seconde.',
    adApplication: 'Ouvrir la publicité par une tension, une question qui pique ou une affirmation contre-intuitive plutôt que par une présentation neutre du produit.',
    concreteExample: '« Vous en avez marre de perdre 3h chaque jour à répondre à des curieux sans jamais conclure de vente sur WhatsApp ? » ou « 90% des vendeurs à Thiès font encore cette erreur coûteuse... »'
  },
  {
    number: 3,
    title: 'Le client doit se convaincre lui-même',
    sourceBook: 'To Sell Is Human',
    author: 'Daniel Pink',
    concept: 'Pink démontre que les messages formulés en questions (« question pitch ») sont souvent plus persuasifs que les simples affirmations. Ils forcent le cerveau du lecteur à générer sa propre réponse favorable, créant un engagement cognitif bien plus fort.',
    adApplication: 'Remplacer les phrases purement affirmatives par des questions engageantes qui invitent à la projection.',
    concreteExample: 'Remplacer « Notre méthode va booster votre commerce » par « Et si vous pouviez doubler vos commandes WhatsApp dès ce week-end sans dépenser 1 FCFA de plus en pub ? »'
  },
  {
    number: 4,
    title: 'Une publicité doit résoudre un problème, pas décrire un produit',
    sourceBook: 'SPIN Selling',
    author: 'Neil Rackham',
    concept: 'Rackham prouve que les ventes se concluent en formulant d’abord le problème et son implication douloureuse avant de proposer la solution. Appliqué à la pub, le texte doit nommer une douleur précise avant d’introduire le produit.',
    adApplication: 'Structurer la pub en 2 temps : « Voici le problème quotidien que vous vivez peut-être » ➔ « Voici comment ce produit le résout concrètement et immédiatement ».',
    concreteExample: '« Vous préparez vos commandes mais les clients annulent à la livraison ? C’est pour ça que notre système de confirmation par SMS automatisé garantit 95% de livraisons réussies. »'
  },
  {
    number: 5,
    title: 'La preuve sociale vaut plus que l’argumentaire',
    sourceBook: 'To Sell Is Human & Marketing Moderne',
    author: 'Daniel Pink',
    concept: 'Le client moderne a accès à toute l’information et se méfie du discours commercial pur d’un vendeur. Un témoignage vérifiable, un chiffre local précis ou une vidéo d’utilisation réelle convainc 5 fois plus qu’une liste d’adjectifs élogieux.',
    adApplication: 'Intégrer systématiquement un élément de preuve sociale (nombre de clients livrés à Dakar/Thiès, extrait de message WhatsApp d’une cliente, photo avant/après) dans le corps même de la publicité.',
    concreteExample: '« ⭐⭐⭐⭐⭐ Déjà plus de 450 clientes livrées à Dakar et banlieue ce mois-ci. « Reçu en 24h, tissu de qualité supérieure exactement comme en photo » — Aïssatou, Almadies. »'
  },
  {
    number: 6,
    title: 'L’urgence doit être réelle pour rester efficace dans la durée',
    sourceBook: '$100M Offers / $100M Leads',
    author: 'Alex Hormozi',
    concept: 'Hormozi insiste sur le fait que la rareté et l’urgence sont les déclencheurs les plus puissants de passage à l’action immédiat. Mais des fausses urgences répétées en permanence détruisent la confiance et la réputation de la marque.',
    adApplication: 'Utiliser des urgences vérifiables (stock réellement limité à X unités, arrivage spécifique, bonus offert pour les 15 premiers, commande avant telle heure) plutôt que des comptes à rebours factices.',
    concreteExample: '« Arrivage spécial de 25 pièces seulement. 13 sont déjà réservées ce matin. Écrivez en DM avant 18h pour bloquer la vôtre avec la livraison offerte. »'
  },
  {
    number: 7,
    title: 'Le ton doit transmettre une certitude totale',
    sourceBook: 'Way of the Wolf',
    author: 'Jordan Belfort',
    concept: 'Belfort explique que le degré de conviction perçu du vendeur pèse davantage dans la décision d’achat que le contenu purement rationnel du texte. Une publicité hésitante ou remplie de conditionnels fait fuir les acheteurs indécis.',
    adApplication: 'Bannir le conditionnel (« pourrait vous aider », « semblerait convenir ») et les formulations molles. Rédiger au présent de l’indicatif et à l’affirmatif avec autorité bienveillante.',
    concreteExample: 'Écrire « Ce produit élimine les taches tenaces dès le premier lavage », JAMAIS « Ce produit pourrait vous aider à mieux laver ». Certitude absolue.'
  },
  {
    number: 8,
    title: 'Anticiper et neutraliser l’objection avant qu’elle ne soit posée',
    sourceBook: 'Never Split the Difference / Closing the Sale',
    author: 'Chris Voss & Zig Ziglar',
    concept: 'Les publicités les plus rentables intègrent d’emblée la réponse aux objections majeures (peur d’arnaque, qualité décevante, délai de livraison, prix) directement dans le texte, avant même que le prospect n’ait eu le temps de douter.',
    adApplication: 'Insérer une ligne de réassurance explicite : paiement à la livraison, vérification du produit avant règlement Wave/Cash, garantie satisfait ou remboursé sous 7 jours.',
    concreteExample: '« ✅ Paiement à la livraison disponible : vous ouvrez le colis et vous vérifiez la marchandise avant de payer au livreur. Satisfait ou remboursé sous 7 jours. »'
  }
];

// 2. ARCHITECTURE EN 6 BLOCS
export const CLOSING_ADS_BLOCKS: AdBlock[] = [
  {
    blockNumber: 1,
    name: 'Le Hook (Accroche percutante)',
    role: 'Capter l’attention en 1 à 2 lignes maximum. Créer une tension immédiate, susciter une vive curiosité ou nommer la douleur du client.',
    inspiredBy: 'Oren Klaff (Frame Control) / Neil Rackham (Situation Question)',
    guidelines: [
      'Moins de 2 lignes de texte ou 3 secondes en vidéo',
      'Ne jamais mentionner le prix à ce stade',
      'Poser une question qui fait hocher la tête ou pointer une erreur répandue'
    ],
    examples: [
      '« Vous en avez marre de [problème précis au quotidien] ? »',
      '« 90% des commerçants à Dakar font encore cette erreur fatale avec leurs clients WhatsApp... »',
      '« Ce petit accessoire à 8 000 FCFA a totalement transformé la façon dont [cible] fait [action] chaque jour. »'
    ]
  },
  {
    blockNumber: 2,
    name: 'Le Problème (Identification de la douleur)',
    role: 'Nommer précisément la douleur ou la frustration vécue par la cible pour qu’elle se dise immédiatement : « C’est exactement ce qui m’arrive ! »',
    inspiredBy: 'Neil Rackham (SPIN Selling - Problem Question)',
    guidelines: [
      'Décrire des situations concrètes et reconnaissables du quotidien',
      'Amplifier la conséquence négative de ne rien faire',
      'Créer une résonance émotionnelle forte'
    ],
    examples: [
      '« Vous passez vos journées à répondre aux mêmes questions sur WhatsApp, envoyer des photos, donner le prix... pour finir par un « d’accord merci » sans commande ? »',
      '« Vous avez déjà commandé un habit en ligne, attendu 2 semaines, pour recevoir une taille qui ne vous va pas du tout ? »'
    ]
  },
  {
    blockNumber: 3,
    name: 'La Solution + Résultat concret',
    role: 'Présenter l’offre ou le produit comme la réponse directe et évidente, en se concentrant sur le résultat final vécu plutôt que sur les caractéristiques techniques.',
    inspiredBy: 'Alex Hormozi (Équation de valeur) / Brian Tracy',
    guidelines: [
      'Mettre en avant le bénéfice ultime : temps gagné, statut, beauté, économie, tranquillité',
      'Montrer la simplicité d’utilisation',
      'Faire le pont : « C’est pour ça que nous avons créé... »'
    ],
    examples: [
      '« Avec notre [Nom Produit], vous recevez votre commande en moins de 48h à Dakar, vérifiée et essayée avant paiement, sans la moindre mauvaise surprise. »',
      '« En 5 minutes par jour avec cette méthode, vous doublez vos ventes WhatsApp sans changer de produit ni augmenter vos tarifs. »'
    ]
  },
  {
    blockNumber: 4,
    name: 'La Preuve Sociale',
    role: 'Rassurer le cerveau critique avec un élément factuel et vérifiable : avis client, chiffre local, vidéo de déballage ou photo d’un client satisfait.',
    inspiredBy: 'Daniel Pink (To Sell Is Human - Preuve sociale)',
    guidelines: [
      'Utiliser des noms et localisations réelles au Sénégal (Dakar, Thiès, Parcelles, Mermoz)',
      'Citer des chiffres concrets (ex: 350+ clients livrés)',
      'Mettre en avant les étoiles ou une citation véridique'
    ],
    examples: [
      '« Déjà plus de 500 clients livrés à Dakar, Thiès et Saint-Louis ce mois-ci. »',
      '« ⭐⭐⭐⭐⭐ « Livré en 24h chrono, exactement conforme à la vidéo. Je recommande à 100% » — Fatou, Parcelles Assainies. »'
    ]
  },
  {
    blockNumber: 5,
    name: 'La Neutralisation d’objection',
    role: 'Répondre par avance à la peur principale du client (peur de l’arnaque, perte d’argent, retard de livraison, qualité médiocre) directement dans le texte.',
    inspiredBy: 'Chris Voss (Never Split the Difference) / Zig Ziglar',
    guidelines: [
      'Éliminer le risque financier pour le client',
      'Préciser le paiement à la livraison après inspection',
      'Offrir une garantie d’échange ou de remboursement clair sous 7 jours'
    ],
    examples: [
      '« ✅ Paiement à la livraison disponible : vous vérifiez l’état du produit sous vos yeux avant de verser 1 FCFA au livreur. »',
      '« ✅ Garantie 7 jours : si le produit ne vous convient pas, nous vous remboursons intégralement sans poser de questions. »'
    ]
  },
  {
    blockNumber: 6,
    name: 'L’Appel à l’action (CTA) + Urgence',
    role: 'Donner une instruction d’action unique, simple et immédiate, couplée à une raison vérifiable de commander tout de suite.',
    inspiredBy: 'Zig Ziglar (Now or Never Close) / Alex Hormozi (Rareté)',
    guidelines: [
      'Une seule instruction claire : pas de choix multiple qui disperse l’attention',
      'Inviter à commenter un mot-clé précis ou à cliquer sur le lien WhatsApp',
      'Associer une urgence réelle : stock limité ou offre valable jusqu’à date précise'
    ],
    examples: [
      '« Écrivez « JE VEUX » en commentaire ou en DM pour réserver votre pièce — stock limité à 20 unités cette semaine. »',
      '« Cliquez sur le bouton WhatsApp ci-dessous avant 20h pour bénéficier de la livraison offerte sur Dakar ! »'
    ]
  }
];

// 3. LES 5 FORMATS PRÊTS À L'EMPLOI SELON LE CANAL
export const CLOSING_ADS_FORMATS: AdFormatTemplate[] = [
  {
    id: 'fmt_problem_solution',
    name: 'Format 1 : Problème → Solution',
    channelTarget: 'FACEBOOK_INSTA_ADS',
    channelLabel: 'Facebook & Instagram Ads',
    whenToUse: 'Idéal pour un produit physique, un accessoire pratique ou un service qui résout une frustration claire et immédiate.',
    inspiredBy: 'Neil Rackham (SPIN Selling)',
    structure: {
      hook: '[Hook posant le problème précis en 1 ligne]',
      body: '[2 à 3 lignes qui approfondissent la douleur avec des détails vécus]',
      transition: '« C’est pour ça que... »',
      solution: '[Présentation du produit avec résultat concret, pas de jargon technique]',
      proof: '[Preuve sociale courte : nombre de clients au Sénégal ou note]',
      objectionHandling: '[Neutralisation de l’objection : paiement à la livraison / garantie]',
      cta: '[CTA avec urgence claire et mot-clé]'
    },
    sampleText: `Encore un câble d'écouteurs emmêlé dans votre sac ou cassé au bout de deux semaines ?

On connaît tous cette galère : le son qui grésille dès qu'on bouge la tête, les fils qui s'arrachent dans les transports...

C’est pour ça qu’on a sélectionné ces écouteurs sans fil nouvelle génération : autonomie 20h, son limpide même dans le bruit de la rue, et connexion instantanée dès l'ouverture du boîtier.

⭐ Plus de 350 clients livrés à Dakar et Thiès ce mois-ci.
✅ Paiement à la livraison disponible : vous testez le son avant de payer le livreur.
✅ Garantie 7 jours satisfait ou remboursé.

👉 Écrivez « ÉCOUTEURS » en commentaire ou sur WhatsApp au {whatsappNumber} pour bloquer les vôtres — seulement 15 boîtiers restants à ce tarif.`
  },
  {
    id: 'fmt_testimonial_story',
    name: 'Format 2 : Témoignage Transformé',
    channelTarget: 'STORY_REEL_TIKTOK',
    channelLabel: 'TikTok, Reels & Statut WhatsApp (Vidéo courte)',
    whenToUse: 'Très performant en vidéo courte 9:16 ou face caméra lorsque vous disposez d’un vrai retour client ou d’une capture d’écran.',
    inspiredBy: 'Daniel Pink (To Sell Is Human)',
    structure: {
      hook: '[Accroche : Citation choc ou « Avant / Après »]',
      body: '[Contexte rapide : qui est la personne, sa situation de départ]',
      solution: '[Ce qui a basculé grâce au produit en une phrase forte]',
      proof: '[Extrait ou capture du message vocal/texte WhatsApp du client]',
      objectionHandling: '[Rassurance immédiate sur la facilité d’accès]',
      cta: '[CTA direct invitant à faire pareil dès aujourd’hui]'
    },
    sampleText: `« J'hésitais vraiment à commander en ligne... aujourd'hui c'est ma 3ème commande chez vous ! »

C’est le message que nous a envoyé Mariama hier matin depuis Mermoz. Comme beaucoup, elle avait peur de recevoir une mauvaise qualité ou de payer sans garantie.

Regardez le résultat en vidéo : la robe tombe parfaitement, le tissu Bazin riche brille sans retouche, et la livraison a été faite en moins de 24h à son bureau.

✅ Chez {businessName}, vous vérifiez toujours votre colis avant de donner 1 FCFA.
✅ Échange de taille gratuit sous 48h.

👉 Vous aussi, écrivez « ROBE » en réponse à ce statut ou en DM pour recevoir la sélection de la semaine !`
  },
  {
    id: 'fmt_irresistible_offer',
    name: 'Format 3 : Offre Irrésistible (Empilement de Valeur)',
    channelTarget: 'OFFER_FLASH',
    channelLabel: 'Vente Flash, Tabaski / Korité, Black Friday & Promotions',
    whenToUse: 'Pour les promotions limitées dans le temps, fins de série, lancements d’offres ou packs événementiels.',
    inspiredBy: 'Alex Hormozi ($100M Offers)',
    structure: {
      hook: '[Hook axé sur le bénéfice ultime rêvé, sans annoncer le prix]',
      body: '[Empilement de valeur : Produit principal + Bonus 1 + Bonus 2 + Garantie VIP]',
      solution: '[Calcul de la valeur globale vs Prix promotionnel exceptionnel]',
      proof: '[Clients déjà conquis ou stock qui s’épuise rapidement]',
      objectionHandling: '[Offre sans aucun risque pour l’acheteur]',
      cta: '[Urgence absolue : date butoir ou stock chiffré strict]'
    },
    sampleText: `Et si vous repartiez avec l’ensemble complet pour votre activité sans exploser votre budget ?

Voici ce qu’on vous offre dans ce Pack Spécial :
1. Le produit principal certifié haute durabilité (Valeur : 25 000 FCFA)
2. BONUS 1 : L'accessoire de protection offert (Valeur : 5 000 FCFA)
3. BONUS 2 : La livraison express offerte sur tout Dakar (Valeur : 2 500 FCFA)
4. Garantie sérénité totale 14 jours échange immédiat.

Valeur totale : 32 500 FCFA.
🔥 Prix exceptionnel pour les 20 premiers : seulement 19 900 FCFA !

⛔ Attention : Dès que les 20 packs sont réservés, l'offre disparaît.
👉 Envoyez « PACK » en message privé ou WhatsApp au {whatsappNumber} pour sécuriser le vôtre avant ce soir minuit.`
  },
  {
    id: 'fmt_direct_objection',
    name: 'Format 4 : Objection Directe (Reciblage d’audience tiède)',
    channelTarget: 'RETARGETING_OBJECTION',
    channelLabel: 'Reciblage Facebook/Instagram & Relance WhatsApp',
    whenToUse: 'Pour réveiller les prospects qui ont vu vos posts, visité votre profil ou demandé le prix sans finaliser leur commande.',
    inspiredBy: 'Chris Voss (Never Split the Difference) & Zig Ziglar',
    structure: {
      hook: '[Hook qui nomme franchement l’objection probable : « Vous hésitez à cause du prix ? »]',
      body: '[Reformulation empathique et bienveillante de la réticence]',
      solution: '[Réponse concrète chiffrée ou explication rationnelle de la qualité]',
      proof: '[Preuve que les clients qui ont sauté le pas ne regrettent pas]',
      objectionHandling: '[Garantie totale ou cadeau de bienvenue supplémentaire]',
      cta: '[CTA avec un avantage exclusif pour ceux qui reprennent contact]'
    },
    sampleText: `Vous avez vu passer notre collection cette semaine... et le tarif vous a peut-être fait hésiter ?

On vous comprend parfaitement : 18 000 FCFA, c'est un vrai budget. 
Mais ce tarif n'est pas juste pour l'article en lui-même : il comprend une confection avec finitions doublées qui dure 3 ans sans décolorer, la livraison soignée à domicile, et notre garantie zéro risque.

Ramené sur 6 mois d'utilisation, cela vous revient à moins de 100 FCFA par jour pour une tenue impeccable.

🎁 Pour tous ceux qui finalisent leur commande aujourd'hui : nous vous offrons les frais de livraison + un accessoire surprise.
👉 Répondez simplement « JE REVIENS » par WhatsApp au {whatsappNumber} pour débloquer votre cadeau !`
  },
  {
    id: 'fmt_engaging_question',
    name: 'Format 5 : Question Engageante (Post Organique à Forte Interaction)',
    channelTarget: 'ORGANIC_ENGAGEMENT',
    channelLabel: 'Facebook Organique, TikTok & WhatsApp Business',
    whenToUse: 'Pour maximiser les commentaires, déclencher l’algorithme des réseaux sociaux et démarrer des conversations privées en DM/WhatsApp.',
    inspiredBy: 'Daniel Pink (To Sell Is Human - Question Pitch)',
    structure: {
      hook: '[Question ouverte percutante qui interpelle la cible sur ses désirs ou galères]',
      body: '[Courte relance qui fait imaginer la situation idéale]',
      solution: '[Présentation en demi-teinte pour créer une forte curiosité]',
      proof: '[Rappel que la solution existe et fonctionne déjà]',
      objectionHandling: '[Zéro obligation, découverte gratuite]',
      cta: '[Invitation à commenter un mot-clé précis pour recevoir les détails en privé]'
    },
    sampleText: `Question sincère pour tous les entrepreneurs et commerçants à Dakar :

Si vous aviez le choix entre :
A) Continuer à publier tous les jours sans savoir si ça va rapporter une vente
B) Recevoir chaque lundi 3 scripts publicitaires prêts à copier-coller qui déclenchent des commandes WhatsApp

Vous choisiriez quelle option ?

Les 15 premières personnes qui commentent « OPTION B » reçoivent directement en message privé notre guide gratuit pour doubler leurs conversions WhatsApp cette semaine ! 👇`
  }
];

// 4. LES 3 EXEMPLES COMPLETS RÉDIGÉS (Tirés du document Al Amin Ecom)
export const CLOSING_ADS_REAL_EXAMPLES: ReadyMadeAdExample[] = [
  {
    id: 'ex_01_ecommerce',
    category: 'PRODUCT_ECOMMERCE',
    title: 'Exemple 1 — Produit physique e-commerce (Écouteurs sans fil)',
    targetSector: 'E-commerce High-Tech & Accessoires (Dakar & Thiès)',
    applicableChannels: ['Facebook Ads', 'Instagram Post', 'TikTok Script', 'WhatsApp Status'],
    fullCopy: `🎧 Encore un câble d'écouteurs emmêlé dans votre poche ce matin ?

On connaît tous ça : les écouteurs filaires qui se cassent, les fils qui s'emmêlent dans le sac, le son qui coupe quand le câble bouge.

C'est pour ça qu'on propose ces écouteurs sans fil, batterie 20h, son clair même en extérieur — livrés chez vous en 48h.

⭐ Plus de 300 clients livrés à Thiès et Dakar ce mois-ci.
✅ Paiement à la livraison disponible — vous vérifiez avant de payer.
✅ Garantie 7 jours, remboursé si ça ne vous convient pas.

📱 Écrivez « ÉCOUTEURS » en commentaire ou en DM pour réserver — il reste 12 unités à ce prix cette semaine.`,
    structureBreakdown: {
      hook: '🎧 Encore un câble d\'écouteurs emmêlé dans votre poche ce matin ?',
      problem: 'On connaît tous ça : les écouteurs filaires qui se cassent, les fils qui s\'emmêlent dans le sac, le son qui coupe quand le câble bouge.',
      solution: 'C\'est pour ça qu\'on propose ces écouteurs sans fil, batterie 20h, son clair même en extérieur — livrés chez vous en 48h.',
      proof: '⭐ Plus de 300 clients livrés à Thiès et Dakar ce mois-ci.',
      objectionHandling: '✅ Paiement à la livraison disponible — vous vérifiez avant de payer. ✅ Garantie 7 jours, remboursé si ça ne vous convient pas.',
      cta: '📱 Écrivez « ÉCOUTEURS » en commentaire ou en DM pour réserver — il reste 12 unités à ce prix cette semaine.'
    }
  },
  {
    id: 'ex_02_service_training',
    category: 'SERVICE_TRAINING',
    title: 'Exemple 2 — Formation / Service en ligne (Ventes WhatsApp)',
    targetSector: 'Prestation, Formation & Coaching Vente',
    applicableChannels: ['Facebook Post', 'WhatsApp Status', 'Instagram Reel'],
    fullCopy: `Et si vous pouviez doubler vos ventes WhatsApp sans changer de produit ni dépenser plus en publicité ?

La majorité des vendeurs répondent aux messages, donnent le prix... et perdent le client au silence qui suit. Le problème n'est presque jamais le produit : c'est la façon de closer la conversation.

Dans cette formation de 2h, vous apprenez les techniques utilisées par les meilleurs vendeurs pour transformer un simple « c'est combien ? » en commande confirmée.

« J'ai appliqué juste 2 techniques et j'ai fermé 4 ventes de plus dans la semaine » — Aminata, revendeuse à Thiès.

Accès immédiat après paiement, support WhatsApp inclus si vous avez des questions.

⏳ Places limitées à 20 participants pour garder un bon niveau d'accompagnement. Écrivez « FORMATION » en DM pour vous inscrire.`,
    structureBreakdown: {
      hook: 'Et si vous pouviez doubler vos ventes WhatsApp sans changer de produit ni dépenser plus en publicité ?',
      problem: 'La majorité des vendeurs répondent aux messages, donnent le prix... et perdent le client au silence qui suit. Le problème n\'est presque jamais le produit : c\'est la façon de closer la conversation.',
      solution: "Dans cette formation de 2h, vous apprenez les techniques utilisées par les meilleurs vendeurs pour transformer un simple « c'est combien ? » en commande confirmée.",
      proof: "« J'ai appliqué juste 2 techniques et j'ai fermé 4 ventes de plus dans la semaine » — Aminata, revendeuse à Thiès.",
      objectionHandling: 'Accès immédiat après paiement, support WhatsApp inclus si vous avez des questions.',
      cta: '⏳ Places limitées à 20 participants pour garder un bon niveau d\'accompagnement. Écrivez « FORMATION » en DM pour vous inscrire.'
    }
  },
  {
    id: 'ex_03_retargeting_price',
    category: 'RETARGETING_PRICE',
    title: 'Exemple 3 — Publicité de reciblage (Objection Prix)',
    targetSector: 'E-commerce & Boutiques tous secteurs (Relance clients)',
    applicableChannels: ['Facebook Retargeting Ads', 'WhatsApp Direct Message', 'Instagram Story'],
    fullCopy: `Vous avez vu ce produit passer... et le prix vous a peut-être arrêté ?

On comprend : 15 000 FCFA, c'est un vrai choix. Mais ce prix inclut la livraison rapide, la vérification du produit avant paiement complet, et une garantie 7 jours — pas juste l'objet en lui-même.

Ramené sur un mois d'utilisation, ça revient à moins de 500 FCFA par jour.

🎁 Pour ceux qui reviennent cette semaine : livraison offerte, en plus. Écrivez « JE REVIENS » en DM.`,
    structureBreakdown: {
      hook: 'Vous avez vu ce produit passer... et le prix vous a peut-être arrêté ?',
      problem: 'On comprend : 15 000 FCFA, c\'est un vrai choix.',
      solution: 'Mais ce prix inclut la livraison rapide, la vérification du produit avant paiement complet, et une garantie 7 jours — pas juste l\'objet en lui-même. Ramené sur un mois d\'utilisation, ça revient à moins de 500 FCFA par jour.',
      proof: 'Rapport coût/bénéfice décomposé mathématiquement pour le client.',
      objectionHandling: 'Vérification du produit avant paiement complet + garantie 7 jours.',
      cta: '🎁 Pour ceux qui reviennent cette semaine : livraison offerte, en plus. Écrivez « JE REVIENS » en DM.'
    }
  }
];

// 5. ÉTUDE APPROFONDIE DE L'ALGORITHME TIKTOK & CONFORMITÉ DES CANAUX
export const TIKTOK_ALGORITHM_STUDY: TikTokAlgorithmInsight[] = [
  {
    rankingSignal: '1. Taux de Complétion & Watch Time (0 à 3 secondes)',
    weight: 'CRITIQUE',
    description: 'L’algorithme TikTok accorde le coefficient de pondération le plus lourd au pourcentage de la vidéo visionné. Si 60%+ des spectateurs quittent avant 3 secondes, la vidéo est classée comme peu captivante et ne sera plus poussée dans le flux Pour Toi (FYP).',
    actionableTechnique: 'Utiliser un Hook visuel + sonore immédiat : mouvement dès la 1ère seconde, phrase choc affichée en gros caractères sous forme de sous-titre contrasté, bannir les intros longues (« Bonjour à tous j’espère que vous allez bien »).',
    localApplicationSenegal: 'Montrer directement le produit déballé ou poser une question familière en Wolof/Français (« Yaw miy jaay ci ligne... » / « Vous aussi vous perdez vos colis à Dakar ? »).'
  },
  {
    rankingSignal: '2. Boucle de Re-visionnage (Rewatch Rate)',
    weight: 'TRÈS ÉLEVÉ',
    description: 'Lorsqu’un utilisateur regarde la vidéo plus d’une fois (watch time > 100%), TikTok considère le contenu comme exceptionnel et le diffuse à une audience 10x plus large.',
    actionableTechnique: 'Privilégier des formats courts et rythmés de 15 à 28 secondes. Créer une fin en boucle invisible où la dernière phrase s’enchaîne naturellement avec le Hook du début.',
    localApplicationSenegal: 'Faire une démonstration rapide avant/après ou un tutoriel express de 20 secondes sur la manière d’utiliser l’article.'
  },
  {
    rankingSignal: '3. Volume de Commentaires & Déclencheur Algorithmique',
    weight: 'TRÈS ÉLEVÉ',
    description: 'Chaque commentaire généré envoie un signal fort d’intérêt. L’algorithme récompense particulièrement les publications créant un débat ou une incitation à commenter un mot-clé précis.',
    actionableTechnique: 'Terminer par un appel clair à commenter un mot précis : « Écris PROMO en commentaire pour que je t’envoie le lien en privé » ou poser un choix binaire (Option A ou B ?).',
    localApplicationSenegal: 'Demander « Vous préférez la couleur dorée ou argentée ? Écrivez votre choix en commentaire ! »'
  },
  {
    rankingSignal: '4. TikTok SEO & Indexation Sémantique',
    weight: 'ÉLEVÉ',
    description: 'TikTok est devenu le 1er moteur de recherche de la jeunesse. L’algorithme écoute les mots prononcés par la voix, lit les sous-titres incrustés à l’écran et analyse la description texte pour positionner la vidéo.',
    actionableTechnique: 'Prononcer distinctement le nom du produit et la ville (« boutique à Dakar », « livraison Sénégal »), ajouter les sous-titres automatiques et inclure 3 à 5 hashtags de niche très précis.',
    localApplicationSenegal: '#senegaltiktok #dakarbuzz #kebetu #commercedakar #ecommercesenegal #senegalaise'
  },
  {
    rankingSignal: '5. Authenticité UGC vs Publicité Corporate',
    weight: 'TRÈS ÉLEVÉ',
    description: 'Les vidéos ultra-léchées avec graphismes froids convertissent très mal sur TikTok. Les utilisateurs swipent dès qu’ils sentent une publicité classique. Les vidéos filmées à la main au smartphone (UGC - User Generated Content) surperforment de 400%.',
    actionableTechnique: 'Parler face caméra comme à un ami, montrer les vrais colis, les livreurs à moto dans les rues de Dakar, les essayages authentiques.',
    localApplicationSenegal: 'Ambiance atelier, déballage spontané, voix naturelle sans artifice.'
  }
];

// 6. SPÉCIFICATIONS TECHNIQUES ET NORMES PAR CANAL
export const CHANNEL_NORMS: ChannelNorm[] = [
  {
    id: 'TIKTOK',
    name: 'TikTok (FYP & Vidéos courtes)',
    badge: 'Format 9:16 Vertical • 1080×1920',
    recommendedAspect: '9:16 vertical plein écran',
    videoLength: '15 à 35 secondes recommandées',
    hookTiming: '0 à 2,5 secondes (crucial pour le retention rate)',
    textLimits: 'Description courte (100-150 caractères) avec mots-clés de recherche',
    algorithmKey: 'Completion Rate + Rewatch + Commentaires déclencheurs',
    bestPostingHoursSenegal: ['12h30 - 14h00', '18h30 - 20h00', '21h30 - 23h30'],
    proTips: [
      'Garder le texte dans la zone de sécurité (safe zone) pour ne pas être caché par le logo, les boutons like/partage à droite ou le pseudo en bas.',
      'Utiliser des sons tendance en fond musical à 10-15% de volume avec votre voix nette par-dessus.',
      'Toujours inciter à un commentaire déclencheur (« Écris INFO »).'
    ],
    mistakesToAvoid: [
      'Vidéos horizontales 16:9 avec bandes noires',
      'Intro lente de plus de 3 secondes sans montrer le produit',
      'Texte en bas à droite masqué par les boutons de l’interface TikTok'
    ]
  },
  {
    id: 'WHATSAPP',
    name: 'Statut WhatsApp & Messages Directs',
    badge: 'Format 9:16 Vertical • Direct Clôture',
    recommendedAspect: '9:16 vertical (Photo ou Vidéo 15-30s)',
    videoLength: '15 à 30 secondes max par statut',
    hookTiming: 'Immédiat (le client swipe en 1 seconde)',
    textLimits: '150 à 250 caractères par slide sous la photo',
    algorithmKey: 'Proximité relationnelle & Vitesse de réponse par message',
    bestPostingHoursSenegal: ['07h30 - 09h00', '13h00 - 14h30', '18h00 - 19h30', '21h00 - 22h30'],
    proTips: [
      'Publier entre 2 et 4 statuts bien espacés au cours de la journée pour remonter en tête de liste.',
      'Mentionner clairement le prix, le mode de paiement (Wave/Espèces) et le quartier de livraison.',
      'Terminer par « Répondez directement à ce statut pour réserver votre modèle ».'
    ],
    mistakesToAvoid: [
      'Poster 30 photos d’un coup (le fameux chapelet de points que personne ne regarde)',
      'Ne pas mettre le prix ou forcer le client à demander « c’est combien » pour rien',
      'Images floues ou captures d’écran non recadrées'
    ]
  },
  {
    id: 'FACEBOOK',
    name: 'Facebook (Feed Organique & Facebook Ads)',
    badge: 'Format 1:1 Carré ou 4:5 Vertical • Storytelling',
    recommendedAspect: '1:1 (1080×1080) ou 4:5 (1080×1350)',
    videoLength: '30s à 2 min pour les vidéos de démonstration',
    hookTiming: '3 à 5 secondes (première ligne du texte avant "...Voir plus")',
    textLimits: 'Textes moyens à longs acceptés (le storytelling et l’argumentation en 6 blocs fonctionnent très bien)',
    algorithmKey: 'Partages + Commentaires longs + Clics sur le lien / Bouton WhatsApp',
    bestPostingHoursSenegal: ['08h00 - 10h00', '13h00 - 15h00', '20h00 - 22h00'],
    proTips: [
      'Aérer le texte avec des sauts de ligne réguliers et des émojis puces pour une lecture fluide.',
      'Utiliser le bouton officiel « Envoyer un message WhatsApp » pour connecter directement au closing.',
      'Intégrer les 6 blocs complets (Hook, Problème, Solution, Preuve, Neutralisation, CTA).'
    ],
    mistakesToAvoid: [
      'Blocs de texte compacts et indigestes sans paragraphe',
      'Liens externes multiples dans le corps du texte (l’algorithme pénalise les liens sortants)',
      'Langage trop administratif ou sans âme'
    ]
  },
  {
    id: 'INSTAGRAM',
    name: 'Instagram (Reels, Feed & Carrousels)',
    badge: 'Format 4:5 ou 9:16 • Esthétique & Preuve Visuelle',
    recommendedAspect: '9:16 pour les Reels / 4:5 (1080×1350) pour le Feed / 1:1 pour les Carrousels',
    videoLength: '15 à 30 secondes pour les Reels',
    hookTiming: '1 à 3 secondes (accroche visuelle soignée)',
    textLimits: '125 premiers caractères cruciaux avant le bouton « ...plus »',
    algorithmKey: 'Enregistrements (Saves) + Partages en Story/DM + Temps d’arrêt sur l’image',
    bestPostingHoursSenegal: ['12h00 - 14h00', '19h00 - 21h30'],
    proTips: [
      'Les carrousels éducatifs (3 à 7 slides) génèrent le plus de sauvegardes.',
      'Les Reels sont le levier n°1 pour toucher de nouveaux prospects qui ne vous suivent pas encore.',
      'Inviter à envoyer un mot-clé précis en DM (ex : « Envoie PRIX en DM »).'
    ],
    mistakesToAvoid: [
      'Photos de mauvaise qualité ou mal éclairées',
      'Plus de 20 hashtags génériques (#love, #fashion) qui attirent des robots',
      'Oublier d’inviter explicitement à l’action'
    ]
  }
];

// 7. CHECKLIST AVANT PUBLICATION (Partie 5 du document Al Amin Ecom)
export const CLOSING_ADS_CHECKLIST_ITEMS = [
  {
    id: 'chk_hook',
    label: 'Accroche en moins de 2 lignes sans parler du prix',
    description: 'L’accroche capte l’attention en moins de 2 lignes, crée une curiosité ou une tension sans dévoiler le tarif trop tôt.',
    source: 'Oren Klaff / Alex Hormozi'
  },
  {
    id: 'chk_problem',
    label: 'Problème nommé de façon précise et reconnaissable',
    description: 'Le problème du client est formulé précisément pour qu’il se reconnaisse immédiatement, sans formulation vague.',
    source: 'Neil Rackham (SPIN Selling)'
  },
  {
    id: 'chk_solution',
    label: 'Produit présenté par son résultat concret',
    description: 'L’offre est mise en valeur par ce qu’elle change dans la vie du client, pas seulement par une fiche technique froide.',
    source: 'Alex Hormozi / Brian Tracy'
  },
  {
    id: 'chk_proof',
    label: 'Preuve sociale intégrée dans le texte',
    description: 'Un élément vérifiable (chiffre de clients à Dakar/Thiès, avis, avant/après) est présent dans la publication.',
    source: 'Daniel Pink'
  },
  {
    id: 'chk_objection',
    label: 'Objection principale neutralisée par avance',
    description: 'La peur du client (prix, conformité photo, délai, arnaque) est désamorcée : paiement à la livraison, garantie 7 jours.',
    source: 'Chris Voss / Zig Ziglar'
  },
  {
    id: 'chk_urgency',
    label: 'Urgence réelle et vérifiable',
    description: 'L’urgence repose sur un stock chiffré ou une date limite authentique, pas sur un compte à rebours artificiel perpétuel.',
    source: 'Alex Hormozi'
  },
  {
    id: 'chk_tone',
    label: 'Ton affirmé sans conditionnel',
    description: 'Aucune formulation hésitante (« pourrait », « devrait »). Tout est rédigé au présent avec une certitude totale.',
    source: 'Jordan Belfort'
  },
  {
    id: 'chk_cta',
    label: 'Appel à l’action unique et limpide',
    description: 'Une seule consigne claire (ex: « Écrivez ÉCOUTEURS en DM »), pas de choix multiples qui diluent la décision.',
    source: 'Zig Ziglar'
  },
  {
    id: 'chk_format',
    label: 'Format adapté au canal choisi',
    description: 'Le ratio (9:16 pour TikTok/Reels, 1:1 ou 4:5 pour Facebook) et le rythme correspondent aux codes de la plateforme.',
    source: 'Étude multi-canaux'
  },
  {
    id: 'chk_read_aloud',
    label: 'Relue à voix haute avec naturel',
    description: 'La publicité a été lue à voix haute : si elle sonne robotique, froide ou trop commerciale, elle a été reformulée.',
    source: 'Bonnes pratiques Al Amin Ecom'
  }
];
