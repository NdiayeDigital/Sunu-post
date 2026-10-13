import type { ContentIdea } from '../types.ts';

export const INITIAL_CONTENT_IDEAS: ContentIdea[] = [
  // ==========================================
  // 1. RESTAURANTS, FAST-FOODS & TRAITEURS
  // ==========================================
  {
    id: 'cnt_resto_01',
    title: 'Mettez en avant le plat du jour (Thiéboudienne / Yassa)',
    objective: 'Obtenir des commandes WhatsApp avant 12h',
    body: `🥘 Aujourd’hui chez [NOM DE LA BOUTIQUE], le feu est allumé depuis le matin ! Au menu : notre fameux Thiéboudienne Penda Mbaye préparé avec amour, légumes frais du marché et poisson bien braisé.

🛵 Livraison rapide à votre bureau ou à domicile sur Dakar et environs.
⏰ Commandes ouvertes jusqu’à 12h30 pour être servi à temps pour la pause !

Écrivez-nous tout de suite sur WhatsApp pour réserver votre part avant la rupture de stock.`,
    callToAction: 'Écrivez "MENU" sur WhatsApp pour réserver chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Photo gros plan du plat bien dressé dans un bol inox ou assiette avec vapeur visible et prix clair.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE (Photo Smartphone / Canva / IA) :
"Créer une photographie culinaire ultra-appétissante au format 9:16 (Statut WhatsApp / Story).
Sujet principal : Plat fumant de Thiéboudienne rouge avec mérou braisé, carottes et piment frais préparé avec passion par [NOM DE LA BOUTIQUE].
Cadrage & Angle : Vue en plongée à 45°, gros plan net avec légère vapeur qui s'échappe du plat, mise au point sur le poisson doré.
Lumière & Ambiance : Lumière naturelle du matin (11h), reflets chauds, couleurs vives et appétissantes.
Texte & Badge incrusté : 'PLAT DU JOUR : 2 500 FCFA - LIVRAISON RAPIDE' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : Logo WhatsApp avec 'Commandes ouvertes avant 12h'. Rendu net et gourmand."`,
    visualTag: 'Plat chaud & vapeur',
    visualGradient: 'from-amber-500 to-orange-700',
    language: 'mixte',
    wolofSnippet: 'Tay ci soubeu gnou tog Thiéboudienne bu nekh ci [NOM DE LA BOUTIQUE] ! Wax lenn gnou ci WhatsApp bala midi.',
    wolofSnippetTranslation: 'Aujourd’hui dès le matin on vous a mijoté un délicieux Thiéboudienne chez [NOM DE LA BOUTIQUE] ! Écrivez-nous sur WhatsApp avant midi.',
    suggestedDay: 'Mardi & Jeudi',
    suggestedTime: '10h45 (juste avant la faim du midi)',
    hashtags: ['#Kebetu', '#DakarFoodies', '#ThieboudienneLover', '#PauseDejDakar', '#LivraisonRapideDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_restaurant',
    locationId: 'loc_dakar_centre',
    createdAt: '2026-08-20T10:00:00Z'
  },
  {
    id: 'cnt_resto_02',
    title: 'Vendredi Grillades & Dibiterie du soir',
    objective: 'Remplir les tables du vendredi soir et booster les commandes à emporter',
    body: `🔥 C’est vendredi ! Après une longue semaine de travail, vous méritez une bonne viande bien assaisonnée au feu de bois chez [NOM DE LA BOUTIQUE].

🥩 Dibiterie agneau, poulet braisé et brochettes juteuses disponibles dès 17h.
📍 Venez manger sur place en terrasse ou commandez votre pack à emporter avec oignons caramélisés et piment maison.

Passez votre commande maintenant pour éviter l'attente du soir !`,
    callToAction: 'Envoyez "DIBI" avec votre quartier sur WhatsApp pour [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Courte vidéo ou photo de la viande sur le grill avec la fumée et le piment rouge posé à côté.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE (Photo Smartphone / Canva / IA) :
"Créer une photographie publicitaire nocturne et chaleureuse au format 9:16 (Statut WhatsApp).
Sujet principal : Morceaux d'agneau grillés au feu de bois, dorés et juteux, servis sur papier kraft avec oignons émincés et piment frais chez [NOM DE LA BOUTIQUE].
Cadrage & Lumière : Éclairage chaleureux tamisé de terrasse, braises rougeoyantes visibles en arrière-plan.
Texte incrusté : 'DIBITERIE DU VENDREDI SOIR - PACK GOURMAND 5 000 FCFA' + badge officiel '[NOM DE LA BOUTIQUE]'.
Appel à l'action : Badge WhatsApp avec 'Commandez votre part avant rupture'. Ambiance festive sénégalaise."`,
    visualTag: 'Grillade & braise',
    visualGradient: 'from-red-600 to-amber-800',
    language: 'fr',
    wolofSnippet: 'Aljuma la ! Yapp bu nekh ak kaani bou xonq ci [NOM DE LA BOUTIQUE], ñëwal ci dibiterie bi.',
    wolofSnippetTranslation: 'C’est vendredi ! De la bonne viande et du piment rouge chez [NOM DE LA BOUTIQUE], viens à la dibiterie.',
    suggestedDay: 'Vendredi',
    suggestedTime: '16h00 (avant la sortie des bureaux)',
    hashtags: ['#Kebetu', '#DibiterieDakar', '#AljumaMubarak', '#GrilladeSenegal', '#DakarByNight'],
    status: 'PUBLISHED',
    sectorId: 'sec_restaurant',
    createdAt: '2026-08-21T14:30:00Z'
  },
  {
    id: 'cnt_resto_03',
    title: 'Pack Pause Déjeuner Entreprise (Bureau)',
    objective: 'Signer des commandes groupées pour les équipes de travail',
    body: `👔 Vous travaillez au bureau ? Ne perdez plus 45 minutes à chercher quoi manger le midi !

[NOM DE LA BOUTIQUE] livre directement dans vos locaux d'entreprise :
✅ Plat complet + canette ou jus local frais (Bissap / Bouye / Gingembre)
✅ Emballage hermétique propre et couverts inclus
✅ Tarifs préférentiels pour les commandes à partir de 3 collègues

Dites à vos collègues et regroupez la commande dès 10h !`,
    callToAction: 'Cliquez sur notre WhatsApp pour recevoir le menu entreprise de [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Plateaux repas bien alignés prêts pour livraison avec bouteilles de bissap frais étiquetées.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE (Photo Smartphone / Canva / IA) :
"Créer un visuel publicitaire corporate et soigné au format 1:1 (Post Carré Réseaux Sociaux).
Sujet : Barquettes hermétiques premium transparentes avec plats chauds variés + bouteilles de jus locaux de [NOM DE LA BOUTIQUE].
Décor : Bureau moderne et lumineux à Dakar (fond flouté), présentation hygiénique impeccable.
Texte incrusté : 'FORMULE BUREAU : PLAT DU JOUR + JUS NATUREL - LIVRAISON RAPIDE' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Commandes groupées sur WhatsApp avant 11h'. Rendu rassurant et professionnel."`,
    visualTag: 'Pack bureau & jus',
    visualGradient: 'from-emerald-600 to-teal-800',
    language: 'fr',
    suggestedDay: 'Lundi',
    suggestedTime: '09h30',
    hashtags: ['#Kebetu', '#DakarEntreprise', '#PauseDejeunerDakar', '#PlateauDakar', '#LivraisonRepasDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_restaurant',
    createdAt: '2026-08-22T08:00:00Z'
  },
  {
    id: 'cnt_resto_04',
    title: 'Jus locaux naturels & Rafraîchissements 100% Teranga',
    objective: 'Booster les ventes additionnelles de boissons maison',
    body: `🥤 Quoi de mieux pour accompagner votre repas qu’un bon jus naturel pressé avec amour ?

Chez [NOM DE LA BOUTIQUE], nos jus sont 100% naturels sans colorants artificiels :
🌺 Bissap rouge menthe bien glacé
🌴 Bouye onctueux parfumé à la vanille
🍋 Gingembre citron tonifiant pour faire le plein d'énergie

Disponible en format 33cl, 50cl et 1L pour toute la famille !`,
    callToAction: 'Commandez vos bouteilles fraîches sur WhatsApp auprès de [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Bouteilles de jus frais ornées de condensation avec feuilles de menthe et morceaux d’ananas.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie publicitaire fraîcheur au format 9:16 (Statut WhatsApp).
Sujet : Bouteilles en verre glacées avec gouttelettes de condensation de Bissap rubis et Bouye crème étiquetées [NOM DE LA BOUTIQUE].
Ambiance : Ensoleillée, fond bois clair et feuilles de menthe fraîche.
Texte : 'JUS 100% NATURELS DU SÉNÉGAL - 1 000 FCFA' + logo '[NOM DE LA BOUTIQUE]'. Rendu rafraîchissant."`,
    visualTag: 'Boissons fraîches',
    visualGradient: 'from-rose-500 to-amber-600',
    language: 'fr',
    suggestedDay: 'Mercredi',
    suggestedTime: '11h15',
    hashtags: ['#BissapFrais', '#BouyeVanille', '#TerangaGourmande', '#DakarFood'],
    status: 'PUBLISHED',
    sectorId: 'sec_restaurant',
    createdAt: '2026-08-23T09:00:00Z'
  },
  {
    id: 'cnt_resto_05',
    title: 'Dimanche en Famille : Méga Plat à Partager',
    objective: 'Capter les repas dominicaux et grandes tablées familiales',
    body: `👨‍👩‍👧‍👦 Le dimanche, maman et papa se reposent ! Laissez [NOM DE LA BOUTIQUE] cuisiner pour toute la maison.

Découvrez notre grand bol familial (pour 4 à 6 personnes) :
🐟 Thiéboudienne Royal ou Yassa Poulet fermier généreusement garni
🥣 Salade fraîche, aloco croustillant et sauce pimentée
🛵 Livraison directe à domicile pour votre déjeuner sans stress

Réservez votre grand bol dès le samedi soir pour une livraison garantie à 13h !`,
    callToAction: 'Écrivez "FAMILLE" sur WhatsApp pour réserver votre grand bol de [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Grande assiette familiale colorée partagée autour d’une table festive.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie festive et chaleureuse au format 1:1 pour le dimanche.
Sujet : Grand plat familial généreux garni de poisson braisé et légumes colorés préparé par [NOM DE LA BOUTIQUE].
Texte : 'DIMANCHE SANS CUISINE : PACK FAMILIAL 4-6 PERSONNES' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Réservation WhatsApp le samedi soir'. Ambiance conviviale."`,
    visualTag: 'Plat familial dimanche',
    visualGradient: 'from-orange-500 to-red-700',
    language: 'mixte',
    wolofSnippet: 'Dimaas bi bul sonal sa bopp ci togg ! [NOM DE LA BOUTIQUE] dina la defaral bol bu makk bu neex.',
    wolofSnippetTranslation: 'Ce dimanche ne te fatigue pas à cuisiner ! [NOM DE LA BOUTIQUE] te prépare un grand bol savoureux.',
    suggestedDay: 'Samedi & Dimanche',
    suggestedTime: '17h00 (samedi) ou 10h00 (dimanche)',
    hashtags: ['#DimancheDakar', '#RepasDeFamille', '#DakarGourmand', '#SaveursDuSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_restaurant',
    createdAt: '2026-08-24T10:00:00Z'
  },
  {
    id: 'cnt_resto_06',
    title: 'Fast-Food & Burger Yassa / Fatayas Gourmands',
    objective: 'Générer des commandes d’après-midi et début de soirée',
    body: `🍔 Envie d'un bon snack gourmand qui sort de l'ordinaire ?

Chez [NOM DE LA BOUTIQUE], nos créations street-food font fureur :
🧅 Notre fameux Burger Yassa avec oignons confits au citron et piment doux
🥟 Barquettes de Fatayas croustillants au poisson et viande hachée
🍟 Frites maison bien dorées et sauce secrète

Parfait pour le goûter des enfants, un match de foot ou une envie nocturne !`,
    callToAction: 'Envoyez "SNACK" sur WhatsApp pour commander chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Burger gourmand fondant avec frites et sauce rouge dans un panier kraft.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel street-food dynamique au format 9:16 (Statut WhatsApp).
Sujet : Burger gourmand avec oignons caramélisés et barquette de fatayas dorés signés [NOM DE LA BOUTIQUE].
Texte : 'LE MEILLEUR BURGER YASSA DE DAKAR' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Passe ta commande sur WhatsApp en 1 clic'. Rendu croustillant et moderne."`,
    visualTag: 'Street-food & burger',
    visualGradient: 'from-amber-500 to-red-600',
    language: 'fr',
    suggestedDay: 'Mercredi & Samedi',
    suggestedTime: '17h30',
    hashtags: ['#BurgerYassa', '#FatayaDakar', '#FastFoodSenegal', '#StreetFoodDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_restaurant',
    createdAt: '2026-08-25T11:00:00Z'
  },

  // ==========================================
  // 2. SALONS DE COIFFURE & BEAUTÉ
  // ==========================================
  {
    id: 'cnt_beaute_01',
    title: 'Anticipation des rendez-vous pour le vendredi',
    objective: 'Remplir le carnet de rendez-vous du week-end dès le mercredi',
    body: `✨ Pour être impeccable le vendredi (Aljummah) et pour vos cérémonies du week-end, réservez dès maintenant chez [NOM DE LA BOUTIQUE] !

Les créneaux de jeudi et vendredi partent très vite :
💇🏾‍♀️ Tresses sans douleur, nattes sénégalaises, rasta chic
💅 Pose d'ongles en gel et manucure soignée
🧴 Soin profond et hydratation pour cheveux naturels

Nos professionnelles sont prêtes pour vous chouchouter dans un cadre climatisé et reposant.`,
    callToAction: 'Envoyez "RENDEZ-VOUS" sur WhatsApp à [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Photo nette de dos et de profil d’un modèle portant une coiffure soignée et brillante.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photo de beauté studio haute définition au format 9:16 (Statut WhatsApp / Story).
Sujet : Nattes sénégalaises tressées avec précision et finition soignée réalisée par [NOM DE LA BOUTIQUE].
Éclairage : Ring Light avec reflets soyeux sur les cheveux, fond de salon de beauté moderne épuré.
Texte : 'TRESSES & COIFFURES CHIC - RÉSERVATION VENDREDI' + logo '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Réservez votre créneau sur WhatsApp'. Rendu glamour et net."`,
    visualTag: 'Coiffure soignée',
    visualGradient: 'from-pink-600 to-purple-800',
    language: 'mixte',
    wolofSnippet: 'Bul xaar ba Aljuma ! Réserver sa place leegi ci [NOM DE LA BOUTIQUE] ngir sa fête ak sa sortie.',
    wolofSnippetTranslation: 'N’attends pas le vendredi ! Réserve ta place dès maintenant chez [NOM DE LA BOUTIQUE] pour tes sorties.',
    suggestedDay: 'Mercredi',
    suggestedTime: '13h30',
    hashtags: ['#Kebetu', '#CoiffureDakar', '#TressesSenegal', '#SalonBeauteDakar', '#DakarGlow'],
    status: 'PUBLISHED',
    sectorId: 'sec_beaute',
    locationId: 'loc_dakar_parcelles',
    createdAt: '2026-08-20T11:00:00Z'
  },
  {
    id: 'cnt_beaute_02',
    title: 'Astuce Beauté / Conseil Soin Cheveux (Gagner la confiance)',
    objective: 'Créer de l’engagement et valoriser le savoir-faire du salon',
    body: `💡 Conseil de pro par l'équipe de [NOM DE LA BOUTIQUE] :

Le vent et la poussière de Dakar assèchent rapidement la fibre capillaire. Pour garder des cheveux souples et sans casse :
1️⃣ Hydratez toujours à l'eau pure avant de sceller avec une huile végétale
2️⃣ Protégez vos pointes avec un bonnet en satin le soir
3️⃣ Réalisez un bain d'huile chaude toutes les deux semaines

Envie d'un diagnostic personnalisé pour vos cheveux ? Venez nous voir chez [NOM DE LA BOUTIQUE] !`,
    callToAction: 'Écrivez "SOIN" sur WhatsApp pour votre diagnostic offert chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Gros plan sur une chevelure saine et brillante avec un flacon de soin naturel.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel éducatif beauté percutant au format 1:1.
Sujet : Chevelure afro volumineuse et brillante soignée avec les produits de [NOM DE LA BOUTIQUE].
Texte : '3 SECRETS CONTRE LA CASSE DES CHEVEUX' + signature d'expert '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Diagnostic offert sur WhatsApp'. Rendu lumineux et professionnel."`,
    visualTag: 'Avant / Après soin',
    visualGradient: 'from-amber-600 to-rose-700',
    language: 'fr',
    suggestedDay: 'Dimanche',
    suggestedTime: '18h00',
    hashtags: ['#AstuceBeauteDakar', '#SoinCapillaireSN', '#CheveuxAfroDakar', '#NappySenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_beaute',
    createdAt: '2026-08-21T16:00:00Z'
  },
  {
    id: 'cnt_beaute_03',
    title: 'Pose d’ongles en Gel & Nail Art Cérémonie',
    objective: 'Attirer les clientes pour manucure et pose de vernis avant le week-end',
    body: `💅 Vos mains méritent ce qu'il y a de plus chic !

Chez [NOM DE LA BOUTIQUE], sublimez vos ongles avec nos prestations exclusives :
✨ Pose américaine & capsules gel longue tenue (plus de 3 semaines sans décollement)
💎 Nail art personnalisé : strass, effet miroir, french chic ou marbré
👣 Forfait Pédicure Spa détente avec gommage et massage relaxant

Venez profiter d’un moment de pur bien-être rien que pour vous !`,
    callToAction: 'Envoyez "ONGLES" sur WhatsApp pour bloquer votre heure chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Gros plan sur des ongles soignés tenant un bijou raffiné ou un verre.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photo macro haute précision manucure au format 9:16 (Statut WhatsApp).
Sujet : Mains soignées aux ongles gel manucurés à la perfection par [NOM DE LA BOUTIQUE], avec bague élégante.
Texte : 'POSE GEL & NAIL ART HAUTE TENUE' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Créneaux limités sur WhatsApp'. Rendu luxueux et net."`,
    visualTag: 'Nail Art & Ongles',
    visualGradient: 'from-fuchsia-600 to-pink-700',
    language: 'fr',
    suggestedDay: 'Jeudi',
    suggestedTime: '12h30',
    hashtags: ['#OnglerieDakar', '#NailArtSenegal', '#ManucureDakar', '#DakarChic'],
    status: 'PUBLISHED',
    sectorId: 'sec_beaute',
    createdAt: '2026-08-22T14:00:00Z'
  },
  {
    id: 'cnt_beaute_04',
    title: 'Pack Beauté Cérémonie : Mariage, Baptême & Fêtes',
    objective: 'Vendre des formules complètes à fort panier moyen',
    body: `👑 Vous êtes la mariée, la marraine ou l'invitée d'honneur d'une grande cérémonie ?

[NOM DE LA BOUTIQUE] a conçu pour vous le Pack Beauté Reine :
💄 Maquillage professionnel longue durée résistant à la chaleur
👑 Coiffure de cérémonie sophistiquée ou pose perruque indétectable
💅 Manucure et pédicure assorties à votre tenue

Ne laissez rien au hasard pour le plus beau jour de votre vie !`,
    callToAction: 'Écrivez "CÉRÉMONIE" sur WhatsApp à [NOM DE LA BOUTIQUE] pour votre devis sur-mesure',
    visualSuggestion: 'Modèle sublimée en tenue de fête avec mise en beauté complète étincelante.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Portrait beauté glamour majestueux au format 9:16.
Sujet : Femme sénégalaise rayonnante maquillée et coiffée par l'équipe de [NOM DE LA BOUTIQUE] pour son mariage.
Texte : 'PACK BEAUTÉ MARIAGE & BAPTÊME' + griffe prestigieuse '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Réservation sur WhatsApp'. Rendu royal et éclatant."`,
    visualTag: 'Pack cérémonie',
    visualGradient: 'from-purple-700 to-rose-600',
    language: 'mixte',
    wolofSnippet: 'Sa bésou mariage walla ngente, [NOM DE LA BOUTIQUE] dina la defar ba nga gënë rafet !',
    wolofSnippetTranslation: 'Pour ton jour de mariage ou baptême, [NOM DE LA BOUTIQUE] te sublime pour que tu sois la plus belle !',
    suggestedDay: 'Lundi',
    suggestedTime: '15h00',
    hashtags: ['#MariageSenegalais', '#MakeUpDakar', '#BeautéDakar', '#CeremonieDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_beaute',
    createdAt: '2026-08-23T11:00:00Z'
  },
  {
    id: 'cnt_beaute_05',
    title: 'Soin Visage Coup d’Éclat & Nettoyage de Peau en Profondeur',
    objective: 'Promouvoir les prestations de soins esthétiques en début de semaine',
    body: `💆🏾‍♀️ Teint fatigué, excès de sébum ou petites imperfections ?

Offrez à votre peau une vraie pause bienfaisante chez [NOM DE LA BOUTIQUE] :
🌿 Nettoyage vapeur et extraction douce des points noirs
✨ Gommage exfoliant illuminateur aux actifs naturels
🧖🏾‍♀️ Masque apaisant et modelage du visage relaxant

Repartez avec un teint frais, unifié et un éclat incomparable !`,
    callToAction: 'Réservez votre séance de soin visage sur WhatsApp chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Ambiance spa détendue avec serviette chaude, soins naturels et bougie parfumée.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel bien-être et spa lumineux au format 1:1.
Sujet : Soin du visage relaxant avec serviettes blanches et produits naturels chez [NOM DE LA BOUTIQUE].
Texte : 'SOIN VISAGE ÉCLAT IMMÉDIAT - DÈS 10 000 FCFA' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Prenez rendez-vous sur WhatsApp'. Rendu doux et serein."`,
    visualTag: 'Soin du visage',
    visualGradient: 'from-emerald-600 to-teal-700',
    language: 'fr',
    suggestedDay: 'Mardi',
    suggestedTime: '11h00',
    hashtags: ['#SoinVisageDakar', '#SpaDakar', '#GlowDakar', '#BienEtreSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_beaute',
    createdAt: '2026-08-24T12:00:00Z'
  },
  {
    id: 'cnt_beaute_06',
    title: 'Programme Fidélité : Votre 5ème prestation à -50%',
    objective: 'Fidéliser les clientes existantes et encourager les retours réguliers',
    body: `❤️ Parce que votre fidélité est notre plus grande fierté !

Chez [NOM DE LA BOUTIQUE], chaque passage compte :
🎟️ Demandez votre carte de fidélité lors de votre prochaine visite
🎁 Au bout de 4 passages, profitez de -50% sur votre 5ème coiffure ou pose d'ongles
👭 Venez avec une amie et recevez un soin capillaire express offert

Prenez soin de vous tout en faisant des économies chez [NOM DE LA BOUTIQUE] !`,
    callToAction: 'Écrivez "FIDÉLITÉ" sur WhatsApp pour activer vos avantages chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Carte de fidélité élégante avec tampon doré et sourire de cliente satisfaite.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel promotionnel et fidélité au format 1:1.
Sujet : Carte cadeau de luxe avec ruban d'or signée [NOM DE LA BOUTIQUE].
Texte : 'CARTE PRIVILÈGE : VOTRE 5ÈME PRESTATION À MOITIÉ PRIX !' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Rejoignez le club des clientes privilégiées'. Rendu généreux et élégant."`,
    visualTag: 'Carte fidélité',
    visualGradient: 'from-rose-600 to-pink-800',
    language: 'fr',
    suggestedDay: 'Samedi',
    suggestedTime: '16h00',
    hashtags: ['#BonPlanBeaute', '#FideliteDakar', '#SalonDakar', '#DakarChic'],
    status: 'PUBLISHED',
    sectorId: 'sec_beaute',
    createdAt: '2026-08-25T13:00:00Z'
  },

  // ==========================================
  // 3. BOUTIQUES MODE & VÊTEMENTS
  // ==========================================
  {
    id: 'cnt_mode_01',
    title: 'Nouvel arrivage : Tissus & Modèles Bazin Chic',
    objective: 'Créer un sentiment d’urgence et déclencher des commandes immédiates',
    body: `👗 NOUVEL ARRIVAGE CHIC CHEZ [NOM DE LA BOUTIQUE] !

Nos nouveaux modèles en Bazin riche et Ganila aux finitions soignées sont enfin disponibles en boutique. Des coupes modernes qui subliment votre silhouette pour vos cérémonies, baptêmes et sorties.

⚠️ Attention : petites séries pour que vous restiez unique ! Seulement 5 pièces par coloris.
📦 Expédition dans toutes les régions du Sénégal par GP et livraison express Dakar.`,
    callToAction: 'Envoyez la capture d’écran de votre modèle préféré sur WhatsApp à [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Photo studio du mannequin portant la robe avec les détails de la broderie en zoom.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie de mode haute couture sénégalaise au format 9:16 (Statut WhatsApp / Story).
Sujet : Robe majestueuse en Bazin riche éclatant brodé au fil doré, confectionnée par [NOM DE LA BOUTIQUE].
Mannequin : Femme sénégalaise élégante debout, posture altière mettant en valeur les reflets du tissu.
Texte : 'ÉDITION LIMITÉE - NOUVEL ARRIVAGE' + marque exclusive '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Envoyer la photo au WhatsApp pour commander'. Rendu somptueux et net."`,
    visualTag: 'Broderie & mannequin',
    visualGradient: 'from-purple-700 to-indigo-900',
    language: 'mixte',
    wolofSnippet: 'Modèles yi dafa neex té dafa rafet lool ci [NOM DE LA BOUTIQUE] ! Jëlal sa part tey.',
    wolofSnippetTranslation: 'Les modèles sont magnifiques et très élégants chez [NOM DE LA BOUTIQUE] ! Prends ta part aujourd’hui.',
    suggestedDay: 'Mardi & Jeudi',
    suggestedTime: '19h00 (heure de consultation des statuts)',
    hashtags: ['#Kebetu', '#DakarFashion', '#BazinRiche2026', '#ModeSenegalaise', '#DakarChic'],
    status: 'PUBLISHED',
    sectorId: 'sec_mode',
    createdAt: '2026-08-20T12:00:00Z'
  },
  {
    id: 'cnt_mode_02',
    title: 'Promo fin de série : Déstockage flash 48h',
    objective: 'Écouler le stock restant et générer de la trésorerie rapide',
    body: `🔥 VENTE FLASH 48 HEURES SEULEMENT CHEZ [NOM DE LA BOUTIQUE] !

On fait de la place pour la nouvelle collection ! Profitez de réductions exceptionnelles sur une sélection d'ensembles, robes et accessoires :
🏷️ Jusqu’à -40% de réduction immédiate
📍 Disponible directement en boutique ou en livraison express à domicile

Premier arrivé, premier servi ! Paiement par Wave ou à la livraison.`,
    callToAction: 'Écrivez "PROMO" sur WhatsApp à [NOM DE LA BOUTIQUE] pour le catalogue soldé',
    visualSuggestion: 'Photo dynamique des articles avec un sticker rond rouge "PRIX CASSÉ".',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Affiche promotionnelle percutante à fort impact au format 1:1.
Sujet : 3 tenues chic disposées sur cintres dorés chez [NOM DE LA BOUTIQUE].
Texte : '-40% DÉSTOCKAGE FLASH 48H' + badge officiel '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Recevoir le catalogue privé sur WhatsApp'. Rendu urgent et vendeur."`,
    visualTag: 'Promo flash rouge',
    visualGradient: 'from-rose-600 to-red-800',
    language: 'fr',
    suggestedDay: 'Samedi',
    suggestedTime: '10h00',
    hashtags: ['#DakarVenteFlash', '#SoldeSenegal', '#BonsPlansDakar', '#ShoppingDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_mode',
    createdAt: '2026-08-22T09:00:00Z'
  },
  {
    id: 'cnt_mode_03',
    title: 'La Tenue Parfaite pour le Vendredi (Aljummah Chic)',
    objective: 'Générer des ventes en milieu de semaine avant la prière du vendredi',
    body: `🕌 Vendredi approche : soyez élégant(e) pour la grande prière et votre journée de travail !

Découvrez notre sélection spéciale Vendredi chez [NOM DE LA BOUTIQUE] :
✨ Boubous traditionnels légers et aérés, confectionnés dans des cotons nobles
✨ Coupes soignées et broderies discrètes raffinées
✨ Coloris lumineux : blanc éclatant, bleu ciel, beige et pastel

Passez récupérer le vôtre ou demandez votre livraison dès aujourd'hui !`,
    callToAction: 'Envoyez "VENDREDI" sur WhatsApp pour commander chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Homme ou femme portant un boubou majestueux près d’une arcade lumineuse.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photo d'élégance traditionnelle et moderne au format 9:16.
Sujet : Magnifique ensemble boubou traditionnel porté avec prestance, création signée [NOM DE LA BOUTIQUE].
Ambiance : Sérénité, architecture épurée dakaroise et lumière douce du matin.
Texte : 'COLLECTION ALJUUMAH CHIC' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Disponible dès maintenant sur WhatsApp'. Rendu noble et distingué."`,
    visualTag: 'Boubou traditionnel',
    visualGradient: 'from-blue-600 to-slate-800',
    language: 'mixte',
    wolofSnippet: 'Aljuma mu sell ! Solal yeureu bu sell té rafet ci [NOM DE LA BOUTIQUE].',
    wolofSnippetTranslation: 'Un vendredi béni ! Porte un habit pur et beau de chez [NOM DE LA BOUTIQUE].',
    suggestedDay: 'Mercredi',
    suggestedTime: '16h30',
    hashtags: ['#AljumaChic', '#BoubouDakar', '#ModeAfricaine', '#Kebetu'],
    status: 'PUBLISHED',
    sectorId: 'sec_mode',
    createdAt: '2026-08-23T10:00:00Z'
  },
  {
    id: 'cnt_mode_04',
    title: 'Accessoires & Sacs : La Touche Finale de Votre Look',
    objective: 'Déclencher des ventes croisées d’accessoires et maroquinerie',
    body: `👜 Une jolie tenue sans les bons accessoires, c’est comme un Thiéboudienne sans nététou !

Venez découvrir chez [NOM DE LA BOUTIQUE] notre nouvelle sélection exclusive :
👝 Sacs à main tendance et pochettes de soirée
👠 Chaussures et mules confortables coordonnées
📿 Bijoux dorés et parures qui illuminent votre teint

Faites-vous plaisir ou trouvez le cadeau parfait en quelques clics !`,
    callToAction: 'Demandez les modèles disponibles sur WhatsApp à [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Composition élégante d’un sac chic, d’une paire de chaussures et de bijoux dorés.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Composition flat-lay de maroquinerie de luxe au format 1:1.
Sujet : Sac à main en cuir verni, mules chic assorties et boucles d'oreilles dorées de chez [NOM DE LA BOUTIQUE].
Texte : 'ACCESSOIRES & MAROQUINERIE CHIC' + logo '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Modèles uniques disponibles sur WhatsApp'. Rendu chic et tendance."`,
    visualTag: 'Sacs & accessoires',
    visualGradient: 'from-amber-600 to-stone-800',
    language: 'fr',
    suggestedDay: 'Vendredi',
    suggestedTime: '14h00',
    hashtags: ['#AccessoiresDakar', '#SacDakar', '#ModeFemmeSenegal', '#DakarShopping'],
    status: 'PUBLISHED',
    sectorId: 'sec_mode',
    createdAt: '2026-08-24T11:00:00Z'
  },
  {
    id: 'cnt_mode_05',
    title: 'Sur-Mesure & Retouches Express : Votre Habit Parfait',
    objective: 'Valoriser l’atelier de couture et signer des commandes personnalisées',
    body: `✂️ Vous avez acheté un tissu ou une tenue qui ne tombe pas tout à fait comme vous le souhaitez ?

L'atelier de [NOM DE LA BOUTIQUE] prend soin de vos vêtements :
📏 Prise de mesures précises et ajustements sur-mesure
⚡ Retouches express en 24h chrono (ourlets, cintrage, fermetures)
🧵 Confection complète sur modèle personnalisé pour hommes et femmes

Confiez vos plus beaux tissus à des mains expertes !`,
    callToAction: 'Écrivez "ATELIER" sur WhatsApp pour prendre rendez-vous chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Mètre ruban de couturier, ciseaux dorés et fils de couleurs sur une table de travail soignée.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel artisanal et haute couture au format 1:1.
Sujet : Maître tailleur ajustant un patron sur mannequin avec ciseaux et mètre ruban dans l'atelier [NOM DE LA BOUTIQUE].
Texte : 'COUTURE SUR-MESURE & RETOUCHES EXPRESS 24H' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Contact atelier sur WhatsApp'. Rendu authentique et soigné."`,
    visualTag: 'Couture & atelier',
    visualGradient: 'from-teal-700 to-slate-900',
    language: 'fr',
    suggestedDay: 'Lundi',
    suggestedTime: '11h00',
    hashtags: ['#CoutureDakar', '#TailleurSenegal', '#RetoucheRapide', '#SurMesureDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_mode',
    createdAt: '2026-08-25T09:00:00Z'
  },
  {
    id: 'cnt_mode_06',
    title: 'Spécial Cérémonies : Anticipez vos tenues sans stress',
    objective: 'Sécuriser les commandes de robes et ensembles 2 à 3 semaines à l’avance',
    body: `🎉 La saison des mariages et des baptêmes bat son plein à Dakar !

Pour éviter le stress de dernière minute et les ateliers surchargés :
✂️ Commandez votre tenue sur-mesure dès maintenant chez [NOM DE LA BOUTIQUE]
👗 Large choix de Bazin riche, soies et dentelles de haute qualité
📅 Délais de livraison garantis et essayages soignés

Faites sensation à votre prochain événement sans courir la veille !`,
    callToAction: 'Écrivez "CÉRÉMONIE" sur WhatsApp à [NOM DE LA BOUTIQUE] pour bloquer votre date',
    visualSuggestion: 'Robe de fête majestueuse avec broderies étincelantes sous lumière festive.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie glamour de tenue de cérémonie au format 9:16 (Statut WhatsApp).
Sujet : Ensemble brodé somptueux pour baptême ou mariage, création haute couture signée [NOM DE LA BOUTIQUE].
Texte : 'ANTICIPEZ VOS COMMANDES DE CÉRÉMONIE' + marque '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Réservez votre confection sur WhatsApp'. Rendu festif et grandiose."`,
    visualTag: 'Tenue de fête',
    visualGradient: 'from-amber-600 to-emerald-800',
    language: 'mixte',
    wolofSnippet: 'Ngente ak mariage yi diot na ! Gawa commander sa tenue ci [NOM DE LA BOUTIQUE].',
    wolofSnippetTranslation: 'La saison des baptêmes et mariages est là ! Commande vite ta tenue chez [NOM DE LA BOUTIQUE].',
    suggestedDay: 'Mardi & Vendredi',
    suggestedTime: '17h00',
    hashtags: ['#TenueCeremonie', '#MariageDakar', '#CoutureSenegal', '#EleganceDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_mode',
    campaignId: 'camp_tabaski_2026',
    createdAt: '2026-08-25T15:00:00Z'
  },

  // ==========================================
  // 4. PÂTISSERIES & GOURMANDISES
  // ==========================================
  {
    id: 'cnt_patisserie_01',
    title: 'Gâteaux d’anniversaire sur-mesure personnalisés',
    objective: 'Prendre des commandes de gâteaux 3 à 5 jours à l’avance',
    body: `🎂 Vous avez un anniversaire, un baptême ou une fête à célébrer ?

Faites briller les yeux de vos invités avec un gâteau aussi délicieux qu'impressionnant chez [NOM DE LA BOUTIQUE] :
🍰 Génoise fondante au chocolat, vanille de Madagascar ou caramel beurre salé
🎨 Décoration sur-mesure avec prénom, photo comestible ou thème personnalisé
✨ Ingrédients frais et finitions impeccables

Nos commandes pour le week-end se clôturent chaque jeudi à 18h !`,
    callToAction: 'Envoyez votre idée de gâteau sur WhatsApp à [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Gâteau d’anniversaire magnifiquement décoré avec bougies étincelantes et lettrage en pâte à sucre.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie culinaire de pâtisserie fine au format 9:16 (Statut WhatsApp).
Sujet : Gâteau Layer Cake 2 étages nappé de glaçage miroir chocolat avec macarons dorés et fraises de [NOM DE LA BOUTIQUE].
Texte : 'GÂTEAUX SUR-MESURE DÈS 15 000 FCFA' + badge pâtissier '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Envoyez votre modèle sur WhatsApp'. Rendu irrésistible et festif."`,
    visualTag: 'Gâteau décoré',
    visualGradient: 'from-amber-400 to-pink-600',
    language: 'fr',
    wolofSnippet: 'Am nga anniversaire ci week-end bi ? Commandél sa gâteau bu neex ci [NOM DE LA BOUTIQUE].',
    wolofSnippetTranslation: 'Tu as un anniversaire ce week-end ? Commande ton délicieux gâteau chez [NOM DE LA BOUTIQUE].',
    suggestedDay: 'Lundi & Mardi',
    suggestedTime: '14h00',
    hashtags: ['#Kebetu', '#PatisserieDakar', '#GateauAnniversaireDakar', '#CakeDesignSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_patisserie',
    createdAt: '2026-08-21T09:00:00Z'
  },
  {
    id: 'cnt_patisserie_02',
    title: 'Viennoiseries du matin & Croissants chauds au bureau',
    objective: 'Capter les petits-déjeuners d’équipe et réunions professionnelles',
    body: `🥐 Rien de mieux que l’odeur des croissants tout chauds pour bien démarrer la journée !

[NOM DE LA BOUTIQUE] vous livre dès 7h30 à domicile ou au travail :
🥐 Croissants pur beurre croustillants
🍫 Pains au chocolat fondants
🥖 Pains frais et beignets moelleux
☕ Formule petit-déjeuner complète pour vos réunions d’équipe

Commandez la veille au soir pour être livré pile à l’heure de votre café !`,
    callToAction: 'Écrivez "PETIT-DEJ" sur WhatsApp à [NOM DE LA BOUTIQUE] pour votre livraison matinale',
    visualSuggestion: 'Panier garni de viennoiseries dorées croustillantes avec une tasse de café fumant.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie chaleureuse petit-déjeuner au format 1:1.
Sujet : Croissants et pains au chocolat dorés tout juste sortis du four de [NOM DE LA BOUTIQUE] à côté d'un café fumant.
Texte : 'VIENNOISERIES DU MATIN - LIVRAISON DÈS 7H30' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Commandes la veille sur WhatsApp'. Rendu croustillant et appétissant."`,
    visualTag: 'Croissants & café',
    visualGradient: 'from-amber-500 to-yellow-600',
    language: 'fr',
    suggestedDay: 'Mercredi & Vendredi',
    suggestedTime: '07h15 ou 18h30 (pour le lendemain)',
    hashtags: ['#PetitDejeunerDakar', '#CroissantChaud', '#PatisserieDakar', '#GourmandiseDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_patisserie',
    createdAt: '2026-08-22T08:00:00Z'
  },
  {
    id: 'cnt_patisserie_03',
    title: 'Box Goûter & Mini-Mignardises Sucrées',
    objective: 'Vendre des boîtes de douceurs pour les après-midis et goûters d’enfants',
    body: `🧁 La pause goûter la plus gourmande de Dakar, c'est chez [NOM DE LA BOUTIQUE] !

Découvrez notre Box Mignardises à partager en famille ou entre collègues :
🍓 Mini-tartelettes aux fruits de saison
🍫 Cupcakes moelleux au cœur coulant chocolat
🍩 Mini-donuts et macarons colorés

Une explosion de douceurs pour recharger les batteries avec le sourire !`,
    callToAction: 'Commandez votre Box Goûter sur WhatsApp auprès de [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Boîte pâtissière ouverte dévoilant un assortiment soigné de mini-gâteaux colorés.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel gourmand packaging ouvert au format 1:1.
Sujet : Boîte élégante de mini-pâtisseries variées et colorées étiquetée [NOM DE LA BOUTIQUE].
Texte : 'BOX GOURMANDE DU GOÛTER : 12 DOUCEURS' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Livraison rapide sur WhatsApp'. Rendu éclatant et savoureux."`,
    visualTag: 'Box mignardises',
    visualGradient: 'from-pink-500 to-rose-600',
    language: 'fr',
    suggestedDay: 'Mercredi',
    suggestedTime: '15h00',
    hashtags: ['#GouterDakar', '#CupcakeDakar', '#DouceursDakar', '#PatisserieSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_patisserie',
    createdAt: '2026-08-23T14:00:00Z'
  },
  {
    id: 'cnt_patisserie_04',
    title: 'Cocktail Salé : Pastels poisson & Mini-Chawarmas',
    objective: 'Capter les réceptions d’entreprises, baptêmes et apéritifs dînatoires',
    body: `🥟 Vous organisez un événement ou une réunion professionnelle ?

Laissez [NOM DE LA BOUTIQUE] régaler vos invités avec notre gamme salée cocktail :
🐟 Pastels dorés croustillants au poisson avec notre fameuse sauce nététou pimentée
🌯 Mini-chawarmas savoureux et mini-burgers
🥟 Nems croustillants et beignets salés

Présentation soignée sur plateaux traiteur prêts à servir !`,
    callToAction: 'Écrivez "COCKTAIL" sur WhatsApp à [NOM DE LA BOUTIQUE] pour le devis traiteur',
    visualSuggestion: 'Plateau traiteur raffiné garni de pastels bien dorés et mini-snacks avec coupelles de sauces.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie traiteur cocktail salé au format 1:1.
Sujet : Plateaux de pastels dorés avec coupelle de sauce rouge pimentée et mini-chawarmas réalisés par [NOM DE LA BOUTIQUE].
Texte : 'PLATEAUX COCKTAILS SALÉS - ÉVÉNEMENTS & RÉUNIONS' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Devis WhatsApp en 5 minutes'. Rendu croustillant et pro."`,
    visualTag: 'Pastels & salés',
    visualGradient: 'from-orange-600 to-amber-700',
    language: 'mixte',
    wolofSnippet: 'Pastels bu neex ak sos bu xonq ci [NOM DE LA BOUTIQUE], amna ay plateaux cocktail yu doy !',
    wolofSnippetTranslation: 'De délicieux pastels avec de la bonne sauce chez [NOM DE LA BOUTIQUE], des plateaux cocktails parfaits !',
    suggestedDay: 'Jeudi',
    suggestedTime: '15h30',
    hashtags: ['#PastelsDakar', '#TraiteurDakar', '#EvenementDakar', '#SnackSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_patisserie',
    createdAt: '2026-08-24T10:30:00Z'
  },
  {
    id: 'cnt_patisserie_05',
    title: 'Desserts Traditionnels Revisités : Thiakry & Fondant Baobab',
    objective: 'Valoriser l’originalité des saveurs locales sénégalaises',
    body: `🥛 L’authenticité de nos traditions alliée à la finesse de la pâtisserie moderne !

Chez [NOM DE LA BOUTIQUE], redécouvrez les délices du terroir sénégalais :
🌾 Thiakry crémeux au yaourt onctueux parfumé à la fleur d’oranger
🥭 Verrines mangue fraîche et coulis de bissap acidulé
🍮 Fondant au chocolat et poudre de pain de singe (bouye)

Un régal 100% sénégalais pour terminer vos repas sur une note inoubliable !`,
    callToAction: 'Commandez vos desserts locaux frais sur WhatsApp auprès de [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Verrines transparentes garnies de thiakry crémeux décorées de menthe et fruits locaux.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie culinaire haute gastronomie locale au format 9:16.
Sujet : Verrines de Thiakry gourmand et desserts raffinés aux saveurs locales de [NOM DE LA BOUTIQUE].
Texte : 'DESSERTS DU TERROIR REVISITÉS' + estampille '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Disponibles dès maintenant sur WhatsApp'. Rendu crémeux et élégant."`,
    visualTag: 'Desserts locaux',
    visualGradient: 'from-amber-400 to-teal-700',
    language: 'fr',
    suggestedDay: 'Samedi',
    suggestedTime: '11h30',
    hashtags: ['#ThiakryDakar', '#SaveursLocales', '#TerangaGourmande', '#PatisserieSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_patisserie',
    createdAt: '2026-08-25T10:00:00Z'
  },
  {
    id: 'cnt_patisserie_06',
    title: 'Offre Week-End : Gâteau Familial Partage à Prix Doux',
    objective: 'Déclencher les commandes du dimanche midi pour le dessert familial',
    body: `🥧 Dimanche en famille sans dessert ? Impensable !

Pour votre déjeuner dominical, [NOM DE LA BOUTIQUE] vous propose son gâteau familial (6 à 8 parts) à prix doux :
🍫 Fondant intense chocolat noisette ou tarte aux pommes croustillante
🎂 Moelleux coco vanille prêt à partager
🛵 Livraison le dimanche matin avant 12h sur Dakar

Faites plaisir à toute la tablée avec un dessert artisanal préparé le matin même !`,
    callToAction: 'Écrivez "DESSERT" sur WhatsApp à [NOM DE LA BOUTIQUE] pour réserver votre part',
    visualSuggestion: 'Grand gâteau familial découpé montrant une texture moelleuse et gourmande.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie gourmande et familiale au format 1:1.
Sujet : Gâteau moelleux partagé sur un plat en céramique de [NOM DE LA BOUTIQUE].
Texte : 'OFFRE WEEK-END : DESSERT FAMILIAL 6-8 PARTS' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Réservez avant samedi soir sur WhatsApp'. Rendu convivial."`,
    visualTag: 'Dessert familial',
    visualGradient: 'from-amber-600 to-orange-700',
    language: 'fr',
    suggestedDay: 'Vendredi & Samedi',
    suggestedTime: '17h00',
    hashtags: ['#DimancheEnFamille', '#DessertDakar', '#PatisserieArtisanale', '#DakarGourmand'],
    status: 'PUBLISHED',
    sectorId: 'sec_patisserie',
    createdAt: '2026-08-25T14:30:00Z'
  },

  // ==========================================
  // 5. E-COMMERCE & BOUTIQUES EN LIGNE
  // ==========================================
  {
    id: 'cnt_ecom_01',
    title: 'Paiement à la livraison & Déballage avant de payer',
    objective: 'Lever les freins d’achat en ligne et rassurer les clients méfiants',
    body: `📦 Commander en ligne sans aucun stress ? C’est la garantie [NOM DE LA BOUTIQUE] !

Chez nous, vous ne payez rien à l'avance :
1️⃣ Vous commandez sur WhatsApp en 1 minute
2️⃣ Notre livreur arrive à votre porte sur Dakar dans la journée
3️⃣ Vous ouvrez votre colis, vous vérifiez la conformité du produit et vous payez par Wave ou espèces

Des centaines de clients satisfaits et rassurés chaque semaine !`,
    callToAction: 'Cliquez sur WhatsApp pour voir les articles disponibles chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Boîte d’expédition soignée ouverte révélant le produit avec étiquette rassurante.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel de réassurance e-commerce percutant au format 1:1.
Sujet : Colis d'expédition soigné ouvert avec facture et emballage protecteur de [NOM DE LA BOUTIQUE].
Badges de confiance : '1. Livraison Rapide Dakar', '2. Vérification avant paiement', '3. Paiement Wave / Espèces'.
Texte : '0 RISQUE : VÉRIFIEZ AVANT DE PAYER !' + marque officielle '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Catalogue complet disponible sur WhatsApp'. Rendu net et rassurant."`,
    visualTag: 'Colis & confiance',
    visualGradient: 'from-teal-600 to-cyan-800',
    language: 'fr',
    suggestedDay: 'Mercredi',
    suggestedTime: '12h00',
    hashtags: ['#Kebetu', '#DakarVenteFlash', '#AchatEnLigneDakar', '#PaiementALaLivraison', '#WaveSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_ecommerce',
    createdAt: '2026-08-20T15:00:00Z'
  },
  {
    id: 'cnt_ecom_02',
    title: 'Promo Flash 24H : Stock Limité à Prix Cassé',
    objective: 'Déclencher l’achat d’impulsion avec une date limite stricte',
    body: `⚡ ALERTE PROMO FLASH : 24 HEURES SEULEMENT CHEZ [NOM DE LA BOUTIQUE] !

Pour remercier notre communauté, nous lançons une vente exceptionnelle à prix d'usine sur notre produit le plus demandé :
💥 Réduction immédiate de -30%
🎁 Un cadeau offert dans chaque commande aujourd’hui
⏳ Attention : offre valable jusqu'à demain soir ou jusqu’à épuisement du stock

Ne ratez pas cette occasion d'économiser sur votre achat !`,
    callToAction: 'Envoyez "FLASH" sur WhatsApp à [NOM DE LA BOUTIQUE] pour réserver votre pack',
    visualSuggestion: 'Produit phare entouré d’un chronomètre et d’un macaron rouge flashy -30%.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel dynamique promotion éclair au format 9:16 (Statut WhatsApp / Story).
Sujet : Produit vedette mis en avant avec éclairage percutant et packaging soigné par [NOM DE LA BOUTIQUE].
Texte : 'VENTE FLASH 24H - RÉDUCTION IMMÉDIATE' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Écrivez vite sur WhatsApp pour en profiter'. Rendu vibrant et pressant."`,
    visualTag: 'Vente flash éclair',
    visualGradient: 'from-red-600 to-amber-600',
    language: 'fr',
    suggestedDay: 'Mardi',
    suggestedTime: '18h30',
    hashtags: ['#PromoFlashDakar', '#BonsPlansSenegal', '#AchatDakar', '#VenteEnLigne'],
    status: 'PUBLISHED',
    sectorId: 'sec_ecommerce',
    createdAt: '2026-08-21T17:00:00Z'
  },
  {
    id: 'cnt_ecom_03',
    title: 'Parfums Dubaï & Encens Thiouraye Senteurs Raffinées',
    objective: 'Promouvoir les produits senteurs, parfumerie et bien-être',
    body: `✨ Laissez un sillage inoubliable partout où vous passez grâce à [NOM DE LA BOUTIQUE] !

Découvrez notre nouvelle sélection de parfums d'Orient et senteurs locales :
🌸 Parfums de Dubaï longue tenue (plus de 24h sur vos vêtements)
🌺 Thiouraye artisanal parfumé aux essences précieuses
🧴 Brumes parfumées et déodorants luxueux

Laissez une empreinte élégante et raffinée à chacun de vos pas !`,
    callToAction: 'Demandez les échantillons et parfums disponibles sur WhatsApp chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Flacons de parfum orientaux luxueux avec volutes d’encens légères et reflets dorés.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photo luxueuse cosmétique et parfum au format 9:16 (Statut WhatsApp).
Sujet : Flacon de parfum luxueux oriental avec boîtier d'encens précieux proposé par [NOM DE LA BOUTIQUE].
Ambiance : Dorures délicates, fond velours sombre et reflets chaleureux.
Texte : 'PARFUMS D'ORIENT & THIOURAYE DE LUXE' + marque '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Commander sur WhatsApp'. Rendu majestueux."`,
    visualTag: 'Parfums & luxe',
    visualGradient: 'from-amber-600 to-purple-900',
    language: 'mixte',
    wolofSnippet: 'Xet gu neex te yagg ! Ay parfum yu am classe ak thiouraye bu reuy ci [NOM DE LA BOUTIQUE].',
    wolofSnippetTranslation: 'Une odeur envoûtante et durable ! Des parfums de grande classe et du thiouraye raffiné chez [NOM DE LA BOUTIQUE].',
    suggestedDay: 'Jeudi',
    suggestedTime: '13h00',
    hashtags: ['#ParfumDubaiDakar', '#ThiourayeDakar', '#BeauteSenegal', '#DakarLuxe'],
    status: 'PUBLISHED',
    sectorId: 'sec_ecommerce',
    createdAt: '2026-08-22T12:30:00Z'
  },
  {
    id: 'cnt_ecom_04',
    title: 'Gadgets & Accessoires Pratiques pour Simplifier Votre Quotidien',
    objective: 'Mettre en valeur des produits innovants et utiles qui résolvent un problème',
    body: `💡 Pourquoi se compliquer la vie quand on peut se la simplifier avec [NOM DE LA BOUTIQUE] ?

Découvrez nos nouveautés ingénieuses qui facilitent votre journée :
⚡ Chargeurs rapides multiprises et batteries externes haute capacité
🏠 Petits appareils pratiques pour la cuisine et la maison
📱 Accessoires pour voiture et bureau avec fixation magnétique

Des produits testés, approuvés et garantis avec livraison express partout au Sénégal !`,
    callToAction: 'Écrivez "GADGET" sur WhatsApp à [NOM DE LA BOUTIQUE] pour voir la vidéo démo',
    visualSuggestion: 'Démonstration en action du produit résolvant un problème du quotidien.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel démonstration produit high-tech au format 1:1.
Sujet : Accessoire intelligent en pleine utilisation avec mise en valeur de son efficacité par [NOM DE LA BOUTIQUE].
Texte : 'SIMPLIFIEZ VOTRE QUOTIDIEN AVEC NOS PRODUITS MALINS' + logo '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Voir la vidéo démo sur WhatsApp'. Rendu net et dynamique."`,
    visualTag: 'Gadget pratique',
    visualGradient: 'from-blue-600 to-cyan-700',
    language: 'fr',
    suggestedDay: 'Lundi',
    suggestedTime: '14h00',
    hashtags: ['#HighTechDakar', '#BoutiqueEnLigneDakar', '#BonsPlansSenegal', '#AstuceMaison'],
    status: 'PUBLISHED',
    sectorId: 'sec_ecommerce',
    createdAt: '2026-08-23T16:00:00Z'
  },
  {
    id: 'cnt_ecom_05',
    title: 'Témoignage Client Réel : Avis & Unboxing Vérifié',
    objective: 'Bâtir la preuve sociale et inspirer une confiance totale aux indécis',
    body: `⭐ Merci infiniment pour votre confiance chez [NOM DE LA BOUTIQUE] !

Voici le message reçu ce matin d'un client conquis :
💬 "Colis bien reçu aux Almadies en moins de 3 heures ! Le produit est exactement conforme à la photo et la qualité est au top. Je recommande à 100% !"

Chez [NOM DE LA BOUTIQUE], votre satisfaction n'est pas une option, c'est notre priorité absolue.`,
    callToAction: 'Faites comme nos clients satisfaits : passez votre commande sur WhatsApp auprès de [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Capture d’écran stylisée d’une conversation WhatsApp élogieuse avec photo du colis déballé.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel preuve sociale et avis client au format 1:1.
Sujet : Capture d'avis client 5 étoiles sur fond soigné avec photo du client souriant recevant son colis de [NOM DE LA BOUTIQUE].
Texte : 'PLUS DE 500 CLIENTS CONQUIS CE MOIS-CI !' + badge de vérification '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Rejoignez nos clients satisfaits sur WhatsApp'. Rendu crédible et chaleureux."`,
    visualTag: 'Avis client & étoiles',
    visualGradient: 'from-emerald-500 to-teal-800',
    language: 'fr',
    suggestedDay: 'Vendredi',
    suggestedTime: '17h00',
    hashtags: ['#AvisClientDakar', '#ClientsSatisfaits', '#ConfianceDakar', '#ECommerceSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_ecommerce',
    createdAt: '2026-08-24T15:00:00Z'
  },
  {
    id: 'cnt_ecom_06',
    title: 'Pack Duo Gagnant : Achetez 1, le 2ème à Moitié Prix !',
    objective: 'Augmenter le panier moyen avec une offre groupée attractive',
    body: `🎁 L’OFFRE LA PLUS GÉNÉREUSE DE LA SEMAINE CHEZ [NOM DE LA BOUTIQUE] !

Pourquoi acheter un seul article quand vous pouvez en faire profiter un proche ?
🛍️ Achetez 1 produit de notre sélection vedette
🎉 Le 2ème article identique ou assorti passe immédiatement à -50% !
🛵 Livraison groupée gratuite sur Dakar pour tout pack duo

Faites un cadeau à votre frère, sœur ou collègue tout en divisant les frais !`,
    callToAction: 'Envoyez "DUO" sur WhatsApp à [NOM DE LA BOUTIQUE] pour profiter de la réduction',
    visualSuggestion: 'Deux produits côte à côte avec un gros sticker -50% sur le second.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Affiche promotionnelle pack groupé au format 1:1.
Sujet : Deux articles présentés dans un packaging cadeau chez [NOM DE LA BOUTIQUE].
Texte : 'PACK DUO : LE 2ÈME À -50% + LIVRAISON OFFERTE' + estampille '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Profitez-en avant rupture de stock sur WhatsApp'. Rendu commercial percutant."`,
    visualTag: 'Pack duo -50%',
    visualGradient: 'from-purple-600 to-pink-700',
    language: 'fr',
    suggestedDay: 'Samedi',
    suggestedTime: '11h00',
    hashtags: ['#PackDuo', '#PromoDakar', '#BonPlanShopping', '#BoutiqueDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_ecommerce',
    createdAt: '2026-08-25T11:00:00Z'
  },

  // ==========================================
  // BIJOUTERIE, MONTRES & PARURES DE LUXE
  // ==========================================
  {
    id: 'cnt_bijoux_01',
    title: 'Parures de Cérémonie & Mariage : L’Éclat de l’Or Sans Décoloration',
    objective: 'Séduire les clientes pour mariages, baptêmes et grandes cérémonies',
    body: `✨ Brillez de mille feux lors de vos cérémonies royales avec [NOM DE LA BOUTIQUE] !

Découvrez notre somptueuse parure 4 pièces (Collier princier + Boucles pendantes + Bague ajustable + Bracelet royal) :
💎 Finition plaqué or 18k haute brillance avec cristaux zircon éclatants
🛡️ Traitement garanti anti-oxydation : ne noircit pas au contact de la peau ni de l'eau
🎁 Livrée dans son écrin de velours protecteur

Soyez la reine incontestée de votre événement sans vous ruiner !`,
    callToAction: 'Écrivez "PARURE" sur WhatsApp à [NOM DE LA BOUTIQUE] pour réserver votre parure de cérémonie',
    visualSuggestion: 'Parure complète posée sur buste d’exposition en velours noir avec reflets lumineux sur les pierres.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie publicitaire haute joaillerie au format 1:1.
Sujet : Parure féminine complète en or scintillant avec cristaux taillés exposée avec prestige par [NOM DE LA BOUTIQUE].
Ambiance : Fond velours noir mat, éclairage tamisé créant des éclats dorés spectaculaires.
Texte : 'PARURE ROYALE DE CÉRÉMONIE - ÉCLAT GARANTI' + sceau '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Disponibilité immédiate sur WhatsApp'. Rendu ultra-luxueux."`,
    visualTag: 'Parure royale or',
    visualGradient: 'from-amber-500 to-yellow-700',
    language: 'mixte',
    wolofSnippet: 'Takk bu rafet te dul ñuul ! Parure bu am doole ci [NOM DE LA BOUTIQUE] ngir sa ngente ak sa ceet.',
    wolofSnippetTranslation: 'Un bijou splendide qui ne noircit pas ! Une parure d\'exception chez [NOM DE LA BOUTIQUE] pour vos baptêmes et mariages.',
    suggestedDay: 'Jeudi',
    suggestedTime: '17h30',
    hashtags: ['#BijouxDakar', '#ParureMariage', '#PlaqueOrDakar', '#CeetSenegal', '#DakarLuxe'],
    status: 'PUBLISHED',
    sectorId: 'sec_bijoux',
    createdAt: '2026-08-26T10:00:00Z'
  },
  {
    id: 'cnt_bijoux_02',
    title: 'Montres Chronographes de Prestige : Affirmez Votre Statut',
    objective: 'Cibler les hommes d’affaires et les femmes cherchant un cadeau haut de gamme',
    body: `⌚ L’élégance d’un homme ou d’une femme se reconnaît à son poignet chez [NOM DE LA BOUTIQUE].

Nouvel arrivage de montres chronographes automatiques et quartz de haute précision :
🔥 Boîtier en acier inoxydable et verre saphir anti-rayures
💧 Étanches jusqu'à 30 mètres (résistent aux ablutions et à la pluie)
✨ Bracelet en cuir véritable ou maillons métalliques réglables

Un accessoire indispensable pour sublimer votre tenue de travail ou de vendredi.`,
    callToAction: 'Demandez le catalogue vidéo des montres disponibles sur WhatsApp à [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Gros plan d’une montre de luxe portée au poignet avec costume soigné ou bazin blanc.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photo éditoriale horlogerie masculine au format 9:16 (Statut WhatsApp).
Sujet : Montre chronographe argentée et dorée portée avec un poignet soigné et manchette de chemise de luxe par [NOM DE LA BOUTIQUE].
Texte : 'MONTRES DE PRESTIGE & CHRONOGRAPHES' + logo '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Voir les modèles sur WhatsApp'. Rendu net, masculin et statutaire."`,
    visualTag: 'Montre de prestige',
    visualGradient: 'from-slate-800 to-zinc-950',
    language: 'fr',
    suggestedDay: 'Mardi',
    suggestedTime: '12h30',
    hashtags: ['#MontreDakar', '#MontreHommeDakar', '#LuxeSenegal', '#StyleDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_bijoux',
    createdAt: '2026-08-26T14:00:00Z'
  },
  {
    id: 'cnt_bijoux_03',
    title: 'Bagues & Alliances de Fiançailles : Déclarez Votre Amour Éternel',
    objective: 'Attirer les amoureux et fiancés prêts à concrétiser leur union',
    body: `💍 Un engagement pour la vie mérite un joyau inoubliable chez [NOM DE LA BOUTIQUE].

Faites votre demande en mariage ou célébrez votre anniversaire de rencontre avec nos bagues d'exception :
💎 Solitaire brillant monté sur argent 925 ou plaqué or blanc
📏 Toutes tailles disponibles avec ajustement garanti
💌 Livrée discrètement dans sa boîte velours avec ruban cadeau

Le regard de votre bien-aimée s'illuminera à l'ouverture de l'écrin !`,
    callToAction: 'Consultez les tailles et modèles de bagues en privé sur WhatsApp auprès de [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Boîte à bague entrouverte sur fond rose poudré avec diamant captant la lumière.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel poétique romantique joaillerie au format 1:1.
Sujet : Écrin velours rouge bordeaux entrouvert révélant un solitaire brillant étincelant proposé par [NOM DE LA BOUTIQUE].
Texte : 'ALLIANCES & BAGUES DE FIANÇAILLES' + marque '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Commandez discrètement sur WhatsApp'. Rendu doux et émouvant."`,
    visualTag: 'Bague de fiançailles',
    visualGradient: 'from-rose-600 to-amber-700',
    language: 'mixte',
    wolofSnippet: 'Jaaro bu am clase ngir sa soppe ! Defal ko surprise bu mu mësul fàtte ci [NOM DE LA BOUTIQUE].',
    wolofSnippetTranslation: 'Une alliance de classe pour votre amour ! Faites-lui une surprise inoubliable avec [NOM DE LA BOUTIQUE].',
    suggestedDay: 'Vendredi',
    suggestedTime: '19h00',
    hashtags: ['#MariageSenegal', '#BagueFiancaillesDakar', '#AmourDakar', '#BijouxPrecieux'],
    status: 'PUBLISHED',
    sectorId: 'sec_bijoux',
    createdAt: '2026-08-27T09:00:00Z'
  },
  {
    id: 'cnt_bijoux_04',
    title: 'Colliers & Bracelets Personnalisés : Gravez Votre Prénom',
    objective: 'Générer des commandes d’articles sur-mesure à forte valeur sentimentale',
    body: `🌟 Portez ce qui compte le plus pour vous grâce à la personnalisation [NOM DE LA BOUTIQUE] !

Gravez votre prénom, celui de votre conjoint ou de vos enfants sur nos colliers et gourmettes :
✍️ Écriture en calligraphie arabe ou alphabet français au choix
🥇 En acier inoxydable chirurgical doré ou argenté qui ne ternit jamais
⏱️ Gravure de précision réalisée et livrée sous 48 heures à Dakar

Le cadeau le plus personnel et touchant que vous puissiez offrir ou vous offrir.`,
    callToAction: 'Envoyez votre prénom par WhatsApp à [NOM DE LA BOUTIQUE] pour voir un aperçu virtuel gratuit',
    visualSuggestion: 'Gros plan d’un pendentif avec prénom calligraphié en or sur peau.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photo joaillerie personnalisée au format 1:1.
Sujet : Pendentif doré finement gravé avec un prénom en calligraphie arabe et française par [NOM DE LA BOUTIQUE].
Texte : 'PERSONNALISEZ VOTRE BIJOU : PRÉNOM GRAVÉ EN 48H' + logo '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Aperçu gratuit sur WhatsApp'. Rendu intime et artisanal de qualité."`,
    visualTag: 'Bijou personnalisé',
    visualGradient: 'from-amber-600 to-orange-700',
    language: 'fr',
    suggestedDay: 'Lundi',
    suggestedTime: '13h00',
    hashtags: ['#BijouxPersonnalisesDakar', '#CollierPrenom', '#CadeauDakar', '#SenegalShopping'],
    status: 'PUBLISHED',
    sectorId: 'sec_bijoux',
    createdAt: '2026-08-27T15:00:00Z'
  },
  {
    id: 'cnt_bijoux_05',
    title: 'Garantie Zéro Oxydation : Test de Résistance & Conseils Entretien',
    objective: 'Rassurer sur la durabilité du bijou face aux craintes de noircissement',
    body: `🛡️ Marre d'acheter des bijoux qui noircissent après 3 jours de port ?

Chez [NOM DE LA BOUTIQUE], nous sélectionnons exclusivement du plaqué or renforcé 5 microns et de l'acier inoxydable de grade médical :
💧 Résiste à l’eau du bain, aux ablutions et à la transpiration de Dakar
🧴 Conseils simples : évitez de vaporiser votre parfum directement dessus pour garder la brillance intacte pendant des années !
🤝 Garantie satisfait ou échangé sous 7 jours si le moindre défaut apparaît.

Investissez dans des bijoux durables qui conservent leur éclat comme au premier jour !`,
    callToAction: 'Découvrez notre collection garantie longue durée sur WhatsApp chez [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Comparatif visuel entre un bijou bas de gamme noirci et le bijou [NOM DE LA BOUTIQUE] resplendissant.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel démonstratif réassurance joaillerie au format 1:1.
Sujet : Bijou éclatant trempé dans une coupe d'eau claire montrant sa pureté et son absence de décoloration chez [NOM DE LA BOUTIQUE].
Texte : 'GARANTIE ANTI-OXYDATION : 100% RÉSISTANT À L'EAU' + macaron de confiance '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Commandez sans crainte sur WhatsApp'. Rendu professionnel et rassurant."`,
    visualTag: 'Garantie éclat',
    visualGradient: 'from-teal-700 to-emerald-900',
    language: 'fr',
    suggestedDay: 'Mercredi',
    suggestedTime: '15h00',
    hashtags: ['#BijouxInoxydablesDakar', '#QualiteGarantie', '#PlaqueOrSenegal', '#ConfianceDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_bijoux',
    createdAt: '2026-08-28T11:00:00Z'
  },
  {
    id: 'cnt_bijoux_06',
    title: 'Coffret Cadeau Prêt-à-Offrir : Montre + Bracelet Bijou Assorti',
    objective: 'Maximiser les ventes de cadeaux pour anniversaires et surprises amoureuses',
    body: `🎁 Une surprise clé en main qui fait battre les cœurs chez [NOM DE LA BOUTIQUE] !

Vous cherchez le cadeau idéal sans vous casser la tête ?
✨ Notre coffret luxe combine une montre d’exception et son bracelet jonc orné assorti
🎀 Coffret cadeau rigide avec ruban satiné + carte de vœux personnalisée offerte
🛵 Livraison surprise discrète possible directement au bureau de votre partenaire sur Dakar !

Faites sensation avec un cadeau prestigieux qui marque les esprits.`,
    callToAction: 'Réservez votre coffret cadeau surprise sur WhatsApp avec [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Boîtier cadeau luxueux ouvert présentant la montre et le bracelet assorti avec ruban cadeau.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photo pack cadeau de fête au format 1:1.
Sujet : Coffret cadeau luxueux ouvert montrant une montre et un bracelet assorti posés sur un coussinet en velours chez [NOM DE LA BOUTIQUE].
Texte : 'COFFRET CADEAU PRÊT-À-OFFRIR : MONTRE + BRACELET ASSORTI' + estampille '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Faites votre surprise sur WhatsApp'. Rendu festif et généreux."`,
    visualTag: 'Coffret cadeau bijou',
    visualGradient: 'from-purple-700 to-indigo-950',
    language: 'mixte',
    wolofSnippet: 'Mayel sa nit ki loo xam ne dina ci bég lool ! Coffret cadeau bu am classe ci [NOM DE LA BOUTIQUE].',
    wolofSnippetTranslation: 'Offrez un cadeau qui fera un plaisir immense ! Un coffret de grande classe chez [NOM DE LA BOUTIQUE].',
    suggestedDay: 'Samedi',
    suggestedTime: '10h30',
    hashtags: ['#CadeauAnniversaireDakar', '#CoffretBijouxDakar', '#SurpriseSenegal', '#ShoppingDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_bijoux',
    createdAt: '2026-08-28T16:00:00Z'
  },

  // ==========================================
  // 6. PRESTATAIRES DE SERVICES LOCAUX
  // ==========================================
  {
    id: 'cnt_services_01',
    title: 'Nettoyage & Rénovation Canapés et Tapis à Domicile',
    objective: 'Obtenir des demandes de devis direct avec photos de meubles',
    body: `🛋️ Vos canapés, matelas ou tapis ont pris la poussière ou des taches tenaces ?

Ne les jetez pas, redonnez-leur une seconde jeunesse grâce à [NOM DE LA BOUTIQUE] !
✅ Injection / extraction professionnelle qui élimine 99% des acariens et mauvaises odeurs
✅ Produits désinfectants sans danger pour les enfants et les animaux
✅ Intervention rapide directement à votre domicile sur toute la presqu’île de Dakar

Un résultat comme neuf en moins de 2 heures d'intervention !`,
    callToAction: 'Envoyez la photo de votre meuble sur WhatsApp à [NOM DE LA BOUTIQUE] pour votre devis immédiat',
    visualSuggestion: 'Comparatif Avant / Après montrant la moitié d’un fauteuil propre et l’autre moitié tachée.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel comparatif Avant / Après saisissant au format 1:1.
Sujet : Canapé de salon divisé par une ligne nette : côté gauche poussiéreux / côté droit éclatant et désinfecté par [NOM DE LA BOUTIQUE].
Texte : 'AVANT' vs 'APRÈS NETTOYAGE PRO' + tarif '[NOM DE LA BOUTIQUE] DÈS 15 000 FCFA'.
Appel à l'action : 'Envoyez vos photos sur WhatsApp pour devis gratuit'. Rendu probant et professionnel."`,
    visualTag: 'Avant / Après nettoyage',
    visualGradient: 'from-blue-600 to-indigo-800',
    language: 'fr',
    suggestedDay: 'Jeudi & Samedi',
    suggestedTime: '11h00',
    hashtags: ['#Kebetu', '#NettoyageDakar', '#ServiceADomicileDakar', '#MaisonPropreSenegal', '#ArtisanDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_services',
    createdAt: '2026-08-21T11:00:00Z'
  },
  {
    id: 'cnt_services_02',
    title: 'Dépannage Plomberie & Électricité Express à Dakar',
    objective: 'Capter les dépannages urgents de tuyauterie, fuites et pannes de courant',
    body: `⚡ Une fuite d'eau qui inonde votre cuisine ou une coupure de disjoncteur inexpliquée ?

Pas de panique, les techniciens qualifiés de [NOM DE LA BOUTIQUE] interviennent en urgence :
🔧 Recherche et colmatage immédiat de fuites d'eau
⚡ Remplacement de disjoncteurs, prises défectueuses et câblage sécurisé
⏱️ Déplacement rapide dans votre quartier en moins de 45 minutes
📝 Devis clair et transparent avant tout début de travaux

Votre tranquillité d’esprit assurée par des artisans de confiance !`,
    callToAction: 'Appelez ou écrivez d’urgence sur WhatsApp à [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Artisan avec caisse à outils propre et équipement de sécurité inspectant une installation.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel d'assistance et dépannage technique au format 1:1.
Sujet : Technicien professionnel intervenant avec outils soignés pour [NOM DE LA BOUTIQUE].
Texte : 'DÉPANNAGE EXPRESS 7J/7 : PLOMBERIE & ÉLECTRICITÉ' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Intervention rapide sur WhatsApp'. Rendu réactif et rassurant."`,
    visualTag: 'Dépannage express',
    visualGradient: 'from-amber-600 to-blue-700',
    language: 'fr',
    suggestedDay: 'Lundi & Mercredi',
    suggestedTime: '08h30',
    hashtags: ['#PlombierDakar', '#ElectricienDakar', '#DepannageMaison', '#UrgenceDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_services',
    createdAt: '2026-08-22T09:30:00Z'
  },
  {
    id: 'cnt_services_03',
    title: 'Pressing & Blanchisserie Express : Collecte et Retour à Domicile',
    objective: 'Prendre en charge le linge de bureau, costumes et boubous délicats',
    body: `👔 Vos costumes, tailleurs et boubous de fête ont besoin d'un repassage et d'un nettoyage impeccable ?

Ne perdez plus votre temps dans les embouteillages pour déposer votre linge !
[NOM DE LA BOUTIQUE] s'occupe de tout :
🚗 Nous venons récupérer votre linge à votre porte
✨ Nettoyage à sec doux et détachage minutieux sans abîmer les tissus nobles
🛵 Restitution sous housse protectrice sur cintres dans les 48 heures

Portez des vêtements frais et impeccables chaque matin sans lever le petit doigt !`,
    callToAction: 'Écrivez "PRESSING" sur WhatsApp à [NOM DE LA BOUTIQUE] pour planifier votre ramassage',
    visualSuggestion: 'Costumes et boubous impeccablement repassés sous housse transparente.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie soignée pressing et conciergerie au format 9:16 (Statut WhatsApp).
Sujet : Vêtements impeccables sous housse de pressing avec étiquette soignée [NOM DE LA BOUTIQUE].
Texte : 'PRESSING LIVRÉ À DOMICILE & AU BUREAU' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Réservez votre ramassage sur WhatsApp'. Rendu net et haut de gamme."`,
    visualTag: 'Pressing & costume',
    visualGradient: 'from-teal-600 to-slate-800',
    language: 'fr',
    suggestedDay: 'Dimanche & Lundi',
    suggestedTime: '17h00',
    hashtags: ['#PressingDakar', '#NettoyageLinge', '#ServicesDakar', '#ConfortMaison'],
    status: 'PUBLISHED',
    sectorId: 'sec_services',
    createdAt: '2026-08-23T11:00:00Z'
  },
  {
    id: 'cnt_services_04',
    title: 'Entretien & Nettoyage Climatiseurs Avant les Fortes Chaleurs',
    objective: 'Vendre des forfaits de révision et désinfection de splits de climatisation',
    body: `❄️ Votre climatiseur souffle de l'air tiède ou dégage une odeur désagréable ?

À Dakar, la poussière encrasse les filtres et augmente votre facture d'électricité Senelec !
L'équipe de [NOM DE LA BOUTIQUE] assure votre maintenance complète :
🧼 Nettoyage haute pression des filtres et désinfection antibactérienne
❄️ Contrôle du gaz frigorigène et recharge si nécessaire
⚡ Réduction de votre consommation électrique de 20% à 30%

Gardez votre maison et votre bureau bien frais en toute sérénité !`,
    callToAction: 'Écrivez "CLIM" sur WhatsApp à [NOM DE LA BOUTIQUE] pour réserver votre technicien',
    visualSuggestion: 'Split de clim ouvert nettoyé avec jet d’eau contrôlé et filtre comme neuf.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel entretien technique climatisation au format 1:1.
Sujet : Split de climatisation en cours de nettoyage soigné par un technicien de [NOM DE LA BOUTIQUE].
Texte : 'NETTOYAGE CLIMATISEUR & DÉSINFECTION - DÈS 10 000 FCFA' + marque '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Prenez rendez-vous sur WhatsApp'. Rendu frais et rassurant."`,
    visualTag: 'Climatisation & fraîcheur',
    visualGradient: 'from-cyan-600 to-blue-800',
    language: 'fr',
    suggestedDay: 'Mardi',
    suggestedTime: '10h00',
    hashtags: ['#ClimatisationDakar', '#EntretienClim', '#FraicheurMaison', '#DakarServices'],
    status: 'PUBLISHED',
    sectorId: 'sec_services',
    createdAt: '2026-08-24T09:00:00Z'
  },
  {
    id: 'cnt_services_05',
    title: 'Déménagement Sans Stress & Manutention Soignée',
    objective: 'Capter les contrats de déménagement de particuliers et entreprises',
    body: `📦 Vous changez de maison, d'appartement ou de bureau à Dakar ?

Ne risquez pas de casser vos meubles précieux ni vos écrans plats !
[NOM DE LA BOUTIQUE] met à votre disposition :
🚛 Camions capitonnés et sécurisés adaptés au volume de vos affaires
📦 Fourniture de cartons, papier bulle et emballage protecteur pour vos objets fragiles
💪🏾 Équipe de manutentionnaires formés, ponctuels et respectueux de votre intérieur

Déménagez l'esprit léger et installez-vous sans courbatures !`,
    callToAction: 'Envoyez "DÉMÉNAGEMENT" sur WhatsApp à [NOM DE LA BOUTIQUE] pour votre estimation gratuite',
    visualSuggestion: 'Équipe de déménageurs chargeant soigneusement des cartons et meubles protégés dans un camion propre.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel logistique et déménagement sécurisé au format 1:1.
Sujet : Meubles bien protégés par film bulle et cartons propres chargés dans le camion [NOM DE LA BOUTIQUE].
Texte : 'DÉMÉNAGEMENT CLÉ EN MAIN SUR TOUT DAKAR' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Devis gratuit immédiat sur WhatsApp'. Rendu organisé et fiable."`,
    visualTag: 'Déménagement sécurisé',
    visualGradient: 'from-amber-600 to-slate-800',
    language: 'fr',
    suggestedDay: 'Mercredi & Samedi',
    suggestedTime: '14h30',
    hashtags: ['#DemenagementDakar', '#TransportDakar', '#MaisonSenegal', '#LogistiqueDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_services',
    createdAt: '2026-08-25T12:00:00Z'
  },
  {
    id: 'cnt_services_06',
    title: 'Forfait Entretien Régulier pour Bureaux, Commerces & Cabinets',
    objective: 'Signer des contrats récurrents mensuels B2B',
    body: `🏢 La propreté de vos locaux est la première image que vous renvoyez à vos clients et partenaires !

[NOM DE LA BOUTIQUE] propose des forfaits de nettoyage récurrent adaptés aux professionnels :
🧹 Nettoyage des sols, bureaux, vitrines et sanitaires
⏰ Interventions modulables : tôt le matin avant l'ouverture ou en soirée
📝 Facturation mensuelle claire et équipe de nettoyage dédiée

Offrez un environnement sain et valorisant à vos collaborateurs !`,
    callToAction: 'Contactez [NOM DE LA BOUTIQUE] sur WhatsApp pour une visite de vos locaux et un devis B2B',
    visualSuggestion: 'Espace de bureau moderne étincelant avec sols cirés et vitres sans traces.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie corporate propreté de bureaux au format 1:1.
Sujet : Bureau d'entreprise lumineux et étincelant après entretien par l'équipe de [NOM DE LA BOUTIQUE].
Texte : 'ENTRETIEN RÉGULIER BUREAUX & COMMERCES' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Demandez un audit gratuit sur WhatsApp'. Rendu professionnel et soigné."`,
    visualTag: 'Nettoyage bureaux B2B',
    visualGradient: 'from-slate-700 to-emerald-800',
    language: 'fr',
    suggestedDay: 'Vendredi',
    suggestedTime: '15h00',
    hashtags: ['#B2BDakar', '#EntrepriseDakar', '#NettoyageProfessionnel', '#ServicesDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_services',
    createdAt: '2026-08-25T16:00:00Z'
  },

  // ==========================================
  // 7. ÉVÉNEMENTIEL, DÉCO & CÉRÉMONIES
  // ==========================================
  {
    id: 'cnt_evenement_01',
    title: 'Décoration Féerique pour Baptême & Naming Day',
    objective: 'Signer des prestations complètes de décoration de baptême',
    body: `👶🏾 Un nouveau petit ange arrive dans la famille ? Célébrez son baptême comme un conte de fées avec [NOM DE LA BOUTIQUE] !

Notre formule Baptême Royal comprend :
🎈 Arche de ballons organiques aux couleurs personnalisées (pastel, or, bleu ciel, rose poudré)
🎂 Table d’honneur raffinée avec présentoirs à gâteaux dorés et lettrage géant lumineux
👶 Table douce personnalisée avec bonbonnières et cadeaux pour vos invités

Créez des souvenirs inoubliables pour les photos de famille qui resteront gravées à jamais !`,
    callToAction: 'Envoyez "BAPTÊME" sur WhatsApp à [NOM DE LA BOUTIQUE] pour voir nos réalisations',
    visualSuggestion: 'Arche de ballons majestueuse autour d’une table d’honneur de baptême avec lettres lumineuses.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie d'événement féerique au format 9:16 (Statut WhatsApp).
Sujet : Décoration somptueuse de baptême avec arche de ballons pastels et dorés réalisée par [NOM DE LA BOUTIQUE].
Texte : 'PACK DÉCO BAPTÊME & NAMING DAY ROYAL' + logo '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Contactez-nous sur WhatsApp pour réserver votre date'. Rendu doux et éblouissant."`,
    visualTag: 'Déco baptême & ballons',
    visualGradient: 'from-sky-500 to-indigo-700',
    language: 'mixte',
    wolofSnippet: 'Ngente bu rafet lool ! [NOM DE LA BOUTIQUE] dina defaral sa xale bés bu am solo.',
    wolofSnippetTranslation: 'Un magnifique baptême ! [NOM DE LA BOUTIQUE] organise un jour exceptionnel pour ton enfant.',
    suggestedDay: 'Lundi & Mardi',
    suggestedTime: '13h00',
    hashtags: ['#BaptemeDakar', '#DecoBaptemeSenegal', '#EvenementielDakar', '#NgenteChic'],
    status: 'PUBLISHED',
    sectorId: 'sec_evenement',
    createdAt: '2026-08-20T14:00:00Z'
  },
  {
    id: 'cnt_evenement_02',
    title: 'Mariage Royal : Décoration de Salle & Coin des Mariés',
    objective: 'Attirer les futurs mariés pour la scénographie de leur réception',
    body: `💍 Le plus beau jour de votre vie mérite une mise en scène grandiose signée [NOM DE LA BOUTIQUE] !

Faites de votre mariage un moment magique et inoubliable :
✨ Trône des mariés majestueux avec tentures soyeuses et dorures royales
🌸 Compositions florales fraîches et centres de table romantiques
💡 Éclairage d'ambiance féerique (projecteurs LED tamisés et guirlandes scintillantes)
🍽️ Vaisselle et nappage de grand standing

Confiez votre grand jour à des passionnés de la fête !`,
    callToAction: 'Écrivez "MARIAGE" sur WhatsApp à [NOM DE LA BOUTIQUE] pour planifier une consultation',
    visualSuggestion: 'Coin des mariés somptueux avec trône or et fleurs blanches sous éclairage chaleureux.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Scénographie de mariage royal au format 1:1.
Sujet : Espace des mariés orné de trônes dorés, voilages drapés et arrangements floraux créés par [NOM DE LA BOUTIQUE].
Texte : 'DÉCORATION DE MARIAGE PRESTIGE' + estampille '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Consultez notre portfolio sur WhatsApp'. Rendu féerique et luxueux."`,
    visualTag: 'Mariage & trône',
    visualGradient: 'from-amber-500 to-rose-700',
    language: 'fr',
    suggestedDay: 'Mercredi',
    suggestedTime: '17h00',
    hashtags: ['#MariageDakar', '#DecoMariageSenegal', '#MariageRoyalDakar', '#WeddingSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_evenement',
    createdAt: '2026-08-21T15:00:00Z'
  },
  {
    id: 'cnt_evenement_03',
    title: 'Pack Anniversaire Enfant Tout-en-Un (Thème au Choix)',
    objective: 'Vendre des formules complètes pour anniversaires d’enfants',
    body: `🎉 Offrez à votre enfant l'anniversaire dont il a toujours rêvé avec [NOM DE LA BOUTIQUE] !

Pour son jour spécial, profitez de notre Pack Tout Compris :
🎈 Décoration complète selon son héros préféré (Super-héros, Princesses, Jungle, Astronaute)
🤹 Animateur diplômé avec jeux musicaux, maquillage enfant et sculpture sur ballons
🍬 Barbe à papa et popcorn à volonté pour régaler tous ses petits camarades

Moins de fatigue pour les parents, 100% de bonheur pour votre enfant !`,
    callToAction: 'Envoyez "ANNIVERSAIRE" sur WhatsApp à [NOM DE LA BOUTIQUE] avec l’âge de votre enfant',
    visualSuggestion: 'Table d’anniversaire colorée avec ballons à thème et enfants souriants.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel festif et joyeux pour anniversaire enfant au format 1:1.
Sujet : Table décorée sur un thème ludique avec ballons géants et gâteau assorti par [NOM DE LA BOUTIQUE].
Texte : 'PACK ANNIVERSAIRE ENFANT CLÉ EN MAIN' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Réservation des dates sur WhatsApp'. Rendu coloré et joyeux."`,
    visualTag: 'Anniversaire enfant',
    visualGradient: 'from-pink-500 to-amber-500',
    language: 'fr',
    suggestedDay: 'Jeudi',
    suggestedTime: '14h00',
    hashtags: ['#AnniversaireEnfantDakar', '#FeteEnfantSenegal', '#DecoAnniversaire', '#DakarKids'],
    status: 'PUBLISHED',
    sectorId: 'sec_evenement',
    createdAt: '2026-08-22T13:00:00Z'
  },
  {
    id: 'cnt_evenement_04',
    title: 'Sonorisation, Lumières & DJ pour Réceptions Festives',
    objective: 'Louer le matériel audio-visuel et sonorisation pour soirées privées',
    body: `🎵 Une fête réussie, c’est une ambiance qui donne envie à tout le monde de danser !

[NOM DE LA BOUTIQUE] sonorise vos plus beaux moments :
🔊 Enceintes amplifiées professionnelles au son clair et puissant
🎤 Micros sans fil pour vos discours, bénédictions et chants
💡 Jeux de lumière dynamiques, machines à fumée et projecteurs pour enflammer la piste
🎧 DJ expérimenté maîtrisant le Mbalax, l’Afrobeats et les hits du moment

Une acoustique parfaite sans coupure ni grésillement !`,
    callToAction: 'Écrivez "SONO" sur WhatsApp à [NOM DE LA BOUTIQUE] pour votre pack musique',
    visualSuggestion: 'Régie DJ moderne avec jeux de lumière multicolores et enceintes professionnelles.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel vibrant et festif sonorisation au format 1:1.
Sujet : Console DJ professionnelle sous faisceaux de lumières colorées déployée par [NOM DE LA BOUTIQUE].
Texte : 'SONO & LUMIÈRES PRO POUR TOUS VOS ÉVÉNEMENTS' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Disponibilité du matériel sur WhatsApp'. Rendu énergique et moderne."`,
    visualTag: 'Sonorisation & DJ',
    visualGradient: 'from-purple-600 to-blue-700',
    language: 'fr',
    suggestedDay: 'Vendredi',
    suggestedTime: '11h30',
    hashtags: ['#SonoDakar', '#DJSenegal', '#AmbianceDakar', '#SoireeDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_evenement',
    createdAt: '2026-08-23T15:30:00Z'
  },
  {
    id: 'cnt_evenement_05',
    title: 'Événement d’Entreprise & Inauguration de Showroom',
    objective: 'Capter les lancements de produits et soirées professionnelles B2B',
    body: `🏢 Vous inaugurez une nouvelle boutique, un showroom ou fêtez l'anniversaire de votre société ?

Marquez les esprits de vos clients et partenaires avec [NOM DE LA BOUTIQUE] :
📸 Mur photo / Photobooth photocall personnalisé avec votre logo
🎀 Ruban d’inauguration rouge officiel et pupitre de discours soigné
🥂 Tables hautes mange-debout et service d'accueil élégant

Une scénographie professionnelle qui reflète le standing de votre marque !`,
    callToAction: 'Contactez [NOM DE LA BOUTIQUE] sur WhatsApp pour le cahier des charges de votre inauguration',
    visualSuggestion: 'Photocall d’entreprise élégant avec tapis rouge et pupitre sous éclairage soigné.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Scénographie corporate pour soirée d'entreprise au format 1:1.
Sujet : Espace d'inauguration avec mur photo étiqueté logo entreprise et mange-debout par [NOM DE LA BOUTIQUE].
Texte : 'IN AUGURATION & SOIRÉES CORPORATE' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Devis B2B sur WhatsApp'. Rendu élégant et prestigieux."`,
    visualTag: 'Inauguration entreprise',
    visualGradient: 'from-slate-800 to-amber-600',
    language: 'fr',
    suggestedDay: 'Lundi',
    suggestedTime: '10h30',
    hashtags: ['#EvenementielCorporate', '#InaugurationDakar', '#EntrepriseDakar', '#B2BSenegal'],
    status: 'PUBLISHED',
    sectorId: 'sec_evenement',
    createdAt: '2026-08-24T14:00:00Z'
  },
  {
    id: 'cnt_evenement_06',
    title: 'Réservation Anticipée : Bloquez Votre Date pour la Saison des Fêtes',
    objective: 'Remplir le calendrier des cérémonies 1 à 2 mois à l’avance',
    body: `📅 Vous prévoyez une fête pour le mois prochain ou pour les vacances ?

Les week-ends se remplissent très rapidement à Dakar !
Chez [NOM DE LA BOUTIQUE], anticipez votre événement et profitez d'avantages exclusifs :
🎁 -15% sur votre formule pour toute réservation effectuée 4 semaines à l'avance
✅ Date 100% garantie avec équipe dédiée le jour J
🎨 Modélisation 3D de votre décoration offerte lors du premier rendez-vous

Ne laissez personne réserver votre jour de fête avant vous !`,
    callToAction: 'Envoyez votre date prévue sur WhatsApp à [NOM DE LA BOUTIQUE] pour vérifier la disponibilité',
    visualSuggestion: 'Calendrier festif avec date cochée d’un cœur doré et visuel féerique.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel élégant de réservation anticipée au format 1:1.
Sujet : Calendrier prestigieux orné de rubans dorés pour planifier un événement chez [NOM DE LA BOUTIQUE].
Texte : 'RÉSERVEZ VOTRE DATE EN AVANCE : -15% SUR VOTRE PACK' + marque '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Vérifiez la disponibilité de votre date sur WhatsApp'. Rendu chic."`,
    visualTag: 'Réservation anticipée',
    visualGradient: 'from-rose-600 to-amber-600',
    language: 'fr',
    suggestedDay: 'Samedi',
    suggestedTime: '15h00',
    hashtags: ['#CalendrierFete', '#EvenementielDakar', '#DecorationDakar', '#PlanificationMariage'],
    status: 'PUBLISHED',
    sectorId: 'sec_evenement',
    createdAt: '2026-08-25T13:30:00Z'
  },

  // ==========================================
  // 8. AUTO, MOTO & TRANSPORT
  // ==========================================
  {
    id: 'cnt_auto_01',
    title: 'Lavage Auto VIP & Nettoyage Intérieur en Profondeur',
    objective: 'Attirer les automobilistes pour un lavage complet avant le week-end',
    body: `🚗 Votre voiture a accumulé la poussière et le sable de Dakar ?

Offrez à votre véhicule un vrai soin de beauté chez [NOM DE LA BOUTIQUE] :
✨ Prélavage mousse active haute pression qui élimine la crasse sans rayer la carrosserie
🧼 Shampouinage et désinfection complète des sièges, tapis et plafond
🪞 Rénovation du tableau de bord et parfum d'ambiance longue durée offert

Repartez avec une voiture éclatante qui sent le neuf !`,
    callToAction: 'Envoyez "LAVAGE" sur WhatsApp à [NOM DE LA BOUTIQUE] pour connaître l’affluence',
    visualSuggestion: 'Véhicule noir brillant éclatant avec gouttelettes d’eau et mousse de lavage soignée.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie percutante d'automobile étincelante au format 9:16 (Statut WhatsApp).
Sujet : Voiture berline luxueuse sortant d'un lavage soigné avec carrosserie miroir chez [NOM DE LA BOUTIQUE].
Texte : 'LAVAGE AUTO VIP & RÉNOVATION INTÉRIEURE' + logo '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Venez sans attendre ou réservez sur WhatsApp'. Rendu éclatant et net."`,
    visualTag: 'Lavage auto miroir',
    visualGradient: 'from-blue-600 to-slate-900',
    language: 'mixte',
    wolofSnippet: 'Sa auto dafa tilim ? Ñëwal ci [NOM DE LA BOUTIQUE] gnou fomp ko ba mu sett wecc !',
    wolofSnippetTranslation: 'Ta voiture est sale ? Viens chez [NOM DE LA BOUTIQUE] pour un lavage étincelant !',
    suggestedDay: 'Vendredi & Samedi',
    suggestedTime: '09h00',
    hashtags: ['#LavageAutoDakar', '#CarWashSenegal', '#AutoDakar', '#VoiturePropre'],
    status: 'PUBLISHED',
    sectorId: 'sec_auto_moto',
    createdAt: '2026-08-20T16:00:00Z'
  },
  {
    id: 'cnt_auto_02',
    title: 'Vidange Moteur Express & Pack Filtres avec Huile Certifiée',
    objective: 'Générer des entretiens mécaniques préventifs',
    body: `🔧 Ne jouez pas avec la santé de votre moteur ! La chaleur et la circulation dakarois mettent l'huile à rude épreuve.

Chez [NOM DE LA BOUTIQUE], faites votre vidange en 20 minutes chrono :
🛢️ Huile moteur certifiée constructeur de haute qualité (Total, Shell ou Mobil)
⚙️ Remplacement du filtre à huile, filtre à air et filtre d'habitacle
🔍 15 points de contrôle de sécurité offerts (freins, liquide de refroidissement, pneus)

Prolongez la durée de vie de votre véhicule à prix maîtrisé !`,
    callToAction: 'Écrivez "VIDANGE" sur WhatsApp à [NOM DE LA BOUTIQUE] pour recevoir nos tarifs par modèle',
    visualSuggestion: 'Mécanicien en tenue propre versant de l’huile moteur dorée et neuve dans un moteur soigné.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel mécanique professionnelle au format 1:1.
Sujet : Moteur impeccable en cours d'entretien avec bidon d'huile de haute marque chez [NOM DE LA BOUTIQUE].
Texte : 'FORFAIT VIDANGE EXPRESS + 15 POINTS DE CONTRÔLE' + badge d'expert '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Tarifs transparents sur WhatsApp'. Rendu technique et rassurant."`,
    visualTag: 'Vidange moteur',
    visualGradient: 'from-amber-600 to-slate-800',
    language: 'fr',
    suggestedDay: 'Lundi & Jeudi',
    suggestedTime: '10h00',
    hashtags: ['#VidangeDakar', '#MecaniqueSenegal', '#EntretienAuto', '#GarageDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_auto_moto',
    createdAt: '2026-08-21T10:00:00Z'
  },
  {
    id: 'cnt_auto_03',
    title: 'Climatisation Auto : Recharge de Gaz & Diagnostic Fraîcheur',
    objective: 'Capter les réparations de clim automobile avant les chaleurs',
    body: `❄️ Rouler dans les embouteillages de Dakar sans climatisation, c'est l'enfer !

Retrouvez un habitacle frais et agréable en confiant votre véhicule à [NOM DE LA BOUTIQUE] :
🌡️ Diagnostic complet du circuit frigorifique et détection de fuites
💨 Recharge en gaz de qualité R134a certifié
🧴 Traitement antibactérien contre les mauvaises odeurs de ventilation

Ne souffrez plus de la chaleur au volant !`,
    callToAction: 'Envoyez "CLIM AUTO" sur WhatsApp à [NOM DE LA BOUTIQUE] pour un contrôle rapide',
    visualSuggestion: 'Flocon de neige stylisé devant une bouche d’aération de tableau de bord propre.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel fraîcheur habitacle auto au format 1:1.
Sujet : Tableau de bord moderne avec souffle d'air frais symbolisé et technicien qualifié de [NOM DE LA BOUTIQUE].
Texte : 'RECHARGE CLIMATISATION AUTO & DÉTECTION DE FUITE' + marque '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Intervention en 30 min sur WhatsApp'. Rendu professionnel et rafraîchissant."`,
    visualTag: 'Climatisation auto',
    visualGradient: 'from-cyan-600 to-blue-800',
    language: 'fr',
    suggestedDay: 'Mardi',
    suggestedTime: '11h30',
    hashtags: ['#ClimAutoDakar', '#ConfortAuto', '#GarageSenegal', '#AutoDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_auto_moto',
    createdAt: '2026-08-22T11:00:00Z'
  },
  {
    id: 'cnt_auto_04',
    title: 'Pneus Neufs d’Origine & Équilibrage de Sécurité',
    objective: 'Vendre des trains de pneus neufs et prestations d’équilibrage',
    body: `🛞 Vos pneus sont-ils lisses ou déformés par les nids-de-poule ? Votre sécurité et celle de votre famille en dépend !

Chez [NOM DE LA BOUTIQUE], roulez en toute tranquillité :
✅ Large stock de pneus neufs certifiés d'origine pour berlines, 4x4 et SUV
⚡ Montage rapide et équilibrage électronique précis
🛠️ Contrôle de la pression et du parallélisme

Des pneus fiables qui tiennent la route sur le goudron comme sur la piste !`,
    callToAction: 'Envoyez les dimensions de vos pneus sur WhatsApp à [NOM DE LA BOUTIQUE] pour le tarif',
    visualSuggestion: 'Pneus neufs bien alignés avec sculptures profondes et jantes en alliage propres.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie commerciale automobile pneumatique au format 1:1.
Sujet : Pneus neufs d'origine aux sculptures nettes montés sur jantes de sport chez [NOM DE LA BOUTIQUE].
Texte : 'PNEUS NEUFS D'ORIGINE - MONTAGE & ÉQUILIBRAGE OFFERTS' + badge '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Envoyez vos dimensions sur WhatsApp'. Rendu robuste et sécurisant."`,
    visualTag: 'Pneus neufs & sécurité',
    visualGradient: 'from-stone-700 to-red-700',
    language: 'fr',
    suggestedDay: 'Mercredi',
    suggestedTime: '15h00',
    hashtags: ['#PneusDakar', '#SecuriteRoutiere', '#AutoSenegal', '#PneumatiqueDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_auto_moto',
    createdAt: '2026-08-23T14:00:00Z'
  },
  {
    id: 'cnt_auto_05',
    title: 'Accessoires Auto : Tapis Sur-Mesure, Dashcam & Supports',
    objective: 'Promouvoir la vente d’accessoires pratiques pour véhicules',
    body: `🚗 Donnez du style et du confort à votre véhicule avec la sélection d'accessoires [NOM DE LA BOUTIQUE] !

Équipez votre habitacle avec le meilleur :
✨ Tapis de sol 3D sur-mesure étanches et ultra faciles à laver
📱 Supports smartphone magnétiques et chargeurs allume-cigare rapides
📹 Dashcam caméra de bord pour enregistrer vos trajets en toute sécurité
🪞 Housses de sièges respirantes et élégantes

Disponible immédiatement en boutique ou livré à votre bureau !`,
    callToAction: 'Demandez le catalogue accessoires sur WhatsApp à [NOM DE LA BOUTIQUE]',
    visualSuggestion: 'Intérieur de voiture moderne avec tapis 3D et smartphone posé sur support magnétique.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Visuel accessoires automobile modernes au format 1:1.
Sujet : Habitacle luxueux équipé de tapis 3D et support téléphone proposés par [NOM DE LA BOUTIQUE].
Texte : 'ACCESSOIRES AUTO TENDANCE & PRATIQUES' + estampille '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Catalogue WhatsApp disponible'. Rendu moderne et propre."`,
    visualTag: 'Accessoires auto',
    visualGradient: 'from-slate-700 to-indigo-900',
    language: 'fr',
    suggestedDay: 'Jeudi',
    suggestedTime: '17h00',
    hashtags: ['#AccessoiresVoiture', '#AutoDakar', '#TapisAuto', '#HighTechAuto'],
    status: 'PUBLISHED',
    sectorId: 'sec_auto_moto',
    createdAt: '2026-08-24T16:00:00Z'
  },
  {
    id: 'cnt_auto_06',
    title: 'Révision Avant Grand Voyage : Magal, Gamou ou Vacances',
    objective: 'Capter les révisions complètes avant les départs en région',
    body: `🛣️ Vous partez en voyage vers Touba, Tivaouane, Saint-Louis ou en Casamance ?

Ne prenez pas la route sans avoir vérifié les organes vitaux de votre véhicule !
Le Pack Départ Serein de [NOM DE LA BOUTIQUE] comprend :
🔍 Contrôle complet du système de freinage (plaquettes et disques)
💧 Vérification des niveaux de fluides (frein, direction, refroidissement)
🔦 Vérification de l'éclairage complet et de l'état des amortisseurs
🛞 Pression et état de la roue de secours et du cric

Partez l'esprit tranquille et profitez de votre famille en toute sécurité !`,
    callToAction: 'Écrivez "DÉPART" sur WhatsApp à [NOM DE LA BOUTIQUE] pour bloquer votre check-up voyage',
    visualSuggestion: 'Voiture prête pour le voyage sur une belle route ouverte au coucher de soleil.',
    detailedVisualPrompt: `📸 PROMPT DE CRÉATION VISUELLE :
"Photographie inspirante départ en voyage au format 9:16 (Statut WhatsApp).
Sujet : Voiture bien entretenue prête pour la route nationale sénégalaise, vérifiée par [NOM DE LA BOUTIQUE].
Texte : 'PACK CONTRÔLE VOYAGE : FREINS, NIVEAUX & PNEUS' + signature '[NOM DE LA BOUTIQUE]'.
Appel à l'action : 'Réservez votre contrôle avant le départ sur WhatsApp'. Rendu serein et protecteur."`,
    visualTag: 'Contrôle grand voyage',
    visualGradient: 'from-amber-600 to-emerald-800',
    language: 'mixte',
    wolofSnippet: 'Bala nga dem voyage, ñëwal ci [NOM DE LA BOUTIQUE] gnou saytu sa auto bu baax !',
    wolofSnippetTranslation: 'Avant de partir en voyage, viens chez [NOM DE LA BOUTIQUE] pour bien vérifier ta voiture !',
    suggestedDay: 'Mardi & Vendredi',
    suggestedTime: '12h00',
    hashtags: ['#GrandVoyageSenegal', '#MagalTouba', '#GamouTivaouane', '#SecuriteRoutiere', '#AutoDakar'],
    status: 'PUBLISHED',
    sectorId: 'sec_auto_moto',
    createdAt: '2026-08-25T17:00:00Z'
  }
];
