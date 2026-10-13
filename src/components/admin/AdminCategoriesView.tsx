import React, { useState } from 'react';
import {
  Layers,
  Sparkles,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  TrendingUp,
  FileText,
  Copy,
  Users,
  Eye,
  Calendar,
  Tag,
  ArrowUpRight,
  Utensils,
  Shirt,
  ShoppingBag,
  Wrench,
  PartyPopper,
  Car,
  Cake,
  Radio,
  Send,
  Megaphone,
  Check,
  X,
  AlertCircle,
  RefreshCw,
  Info
} from 'lucide-react';
import { Sector, ContentIdea } from '../../types';
import { safeFetchJson } from '../../utils/safeFetch';

interface CategoryWithStats extends Sector {
  ideasCount: number;
  publishedCount?: number;
  assignmentsCount?: number;
  usedCount?: number;
  merchantsCount?: number;
  ideas?: ContentIdea[];
}

interface AdminCategoriesViewProps {
  categories: CategoryWithStats[];
  allIdeas: ContentIdea[];
  onAddIdeaClick: (preselectedSectorId?: string) => void;
  onOpenAiForSector?: (sectorId: string) => void;
  onBroadcastSuccess?: () => void;
}

const SECTOR_PRESETS: Record<string, {
  title: string;
  objective: string;
  body: string;
  callToAction: string;
  visualSuggestion: string;
  detailedVisualPrompt: string;
  wolofSnippet: string;
  hashtags: string;
}> = {
  sec_restaurant: {
    title: "Menu Déjeuner Express & Livraison Chaude",
    objective: "Commandes de midi & WhatsApp direct",
    body: "🥘 Ce midi, régalez-vous avec la cuisine généreuse de {businessName} !\n\n🛵 Livraison ultra rapide et soignée à {neighborhood} et dans tout Dakar.\n\nCommandez avant 12h30 sur WhatsApp pour être servi(e) en priorité !",
    callToAction: "Envoyez 'MENU' par WhatsApp pour commander",
    visualSuggestion: "Gros plan fumant d'un plat sénégalais sur table soignée, lumière du jour",
    detailedVisualPrompt: "Photographie culinaire professionnelle 9:16 d'un plat chaud dakarois traditionnel bien garni, bol artisanal, jus de bissap frais à côté, ambiance restaurant moderne.",
    wolofSnippet: "Ñam bu neex te garaw, ñëwal ci {businessName} !",
    hashtags: "#DakarFood #SenegalCuisine #RestoDakar #SunuPost #Kebetu"
  },
  sec_beaute: {
    title: "Spécial Soin Visage & Coiffure Week-end",
    objective: "Réservations de créneaux salon",
    body: "✨ Vos cheveux et votre peau méritent le meilleur rituel beauté chez {businessName} !\n\n💆‍♀️ Créneaux exclusifs ouverts pour ce week-end à {neighborhood}. Prenez un moment de détente absolue.\n\nRéservez dès maintenant pour garantir votre place !",
    callToAction: "Réservez votre créneau VIP sur WhatsApp",
    visualSuggestion: "Coiffure sénégalaise soignée et teint éclatant dans un salon moderne",
    detailedVisualPrompt: "Portrait 9:16 d'une jeune femme dakaroise au teint lumineux avec coiffure impeccable tressée, salon de beauté chic en arrière-plan, lumière douce dorée.",
    wolofSnippet: "Rafetal sa bopp ak {businessName} !",
    hashtags: "#DakarBeauty #CoiffureDakar #SalonDeBeaute #SunuPost"
  },
  sec_mode: {
    title: "Nouvelle Collection Bazin & Prêt-à-Porter",
    objective: "Commandes personnalisées & ventes privées",
    body: "👗 Coupes modernes, broderies fines et finitions impeccables : découvrez les nouvelles créations exclusives signées {businessName} !\n\n✂️ Tissus sélectionnés avec rigueur, ajustements sur-mesure dans notre atelier à {neighborhood}.\n\nÉcrivez-nous pour réserver votre pièce avant rupture de stock !",
    callToAction: "Consultez le catalogue et commandez sur WhatsApp",
    visualSuggestion: "Tenue moderne élégante portée avec prestance sous soleil dakarois",
    detailedVisualPrompt: "Mannequin dakarois élégant posant en tenue traditionnelle revisitée aux couleurs vives, rue calme des Almadies, prise de vue mode 9:16 nette et haute couture.",
    wolofSnippet: "Sagnsé bu rafet ci {businessName} !",
    hashtags: "#DakarFashion #ModeSenegalaise #CoutureDakar #SunuPost"
  },
  sec_patisserie: {
    title: "Gâteaux Sur-Mesure & Douceurs Fraîches du Jour",
    objective: "Commandes d'anniversaire & gâteaux de fête",
    body: "🎂 Un anniversaire ou un événement à fêter ? {businessName} réalise votre gâteau personnalisé d'exception à {neighborhood} !\n\n🍓 Ingrédients frais, génoise fondante et décorations créatives faites à la main.\n\nCommandez 24h à l'avance pour une livraison parfaite !",
    callToAction: "Personnalisez votre gâteau sur WhatsApp",
    visualSuggestion: "Gâteau artisanal décoré avec soin, fruits frais et ganache dorée",
    detailedVisualPrompt: "Photo pâtisserie 9:16 d'un gâteau d'anniversaire raffiné multi-étages avec fruits tropicaux frais et coulis chocolat, table en marbre, ambiance atelier gourmand.",
    wolofSnippet: "Saf sap te neex, cake bu rafet ci {businessName} !",
    hashtags: "#PatisserieDakar #GateauDakar #GourmandiseKebetu #SunuPost"
  },
  sec_ecommerce: {
    title: "Vente Flash 48h & Livraison Express Offerte",
    objective: "Conversion immédiate et liquidation de stock",
    body: "🔥 Promotion exceptionnelle chez {businessName} !\n\n📦 Pour toute commande confirmée aujourd'hui, la livraison express est 100% offerte partout à Dakar !\n\nStock très limité : premier arrivé, premier servi !",
    callToAction: "Commandez avant épuisement du stock sur WhatsApp",
    visualSuggestion: "Packaging soigné prêt à l'expédition avec sac boutique élégant",
    detailedVisualPrompt: "Composition commerciale 9:16 d'un produit phare avec sac shopping brandé, ruban soigné, smartphone affichant notification WhatsApp, lumière studio moderne.",
    wolofSnippet: "Gaw ci jënd, livraison bi dafay gratuit !",
    hashtags: "#DakarShopping #EcommerceSenegal #BonPlanDakar #SunuPost"
  },
  sec_services: {
    title: "Conseil & Intervention Rapide sous 2 Heures",
    objective: "Prise de rendez-vous B2B & devis express",
    body: "💼 Besoin d'un service fiable et réactif à Dakar ? Faites confiance aux experts de {businessName}.\n\n⚡ Devis clair et gratuit sous 2 heures, équipe qualifiée et garantie de satisfaction à {neighborhood}.\n\nContactez notre conseiller dès aujourd'hui !",
    callToAction: "Demandez votre devis gratuit sur WhatsApp",
    visualSuggestion: "Expert sénégalais en consultation chaleureuse avec un client",
    detailedVisualPrompt: "Scène de travail moderne 9:16, professionnel sénégalais souriant en réunion conseil avec tablette et bloc-notes, bureau lumineux moderne à Dakar Plateau.",
    wolofSnippet: "Ligueey bu téey te wóor ak {businessName} !",
    hashtags: "#DakarServices #BusinessSenegal #ExpertiseLocale #SunuPost"
  },
  sec_evenement: {
    title: "Organisation Complète pour Vos Cérémonies",
    objective: "Réservations de dates pour mariages et baptêmes",
    body: "🎉 Faites de votre fête un souvenir inoubliable avec {businessName} !\n\n✨ Décoration raffinée, matériel sono de pointe et coordination minutieuse à {neighborhood} et environs.\n\nRéservez votre date dès maintenant avant la pleine saison !",
    callToAction: "Réservez votre date dès maintenant sur WhatsApp",
    visualSuggestion: "Salle de réception féerique avec lumières tamisées et décor floral",
    detailedVisualPrompt: "Vue panoramique verticale 9:16 d'un espace de réception de mariage dakarois féerique, chaises dorées, arches de fleurs blanches et drapés satinés sous éclairage chaleureux.",
    wolofSnippet: "Bés bu mag ak mbégte ci {businessName} !",
    hashtags: "#MariageDakar #EvenementielSenegal #CeremonieDakar #SunuPost"
  },
  sec_auto_moto: {
    title: "Check-up Sécurité & Entretien Vidange Express",
    objective: "Visites atelier & maintenance préventive",
    body: "🚗 Roulez en toute sécurité à Dakar grâce au check-up complet chez {businessName} !\n\n🔧 Vidange, révision freinage et climatisation en moins d'une heure à {neighborhood}.\n\nPrenez rendez-vous avant vos trajets du week-end !",
    callToAction: "Prenez rendez-vous à l'atelier sur WhatsApp",
    visualSuggestion: "Technicien qualifié effectuant le contrôle minutieux d'un moteur",
    detailedVisualPrompt: "Atelier mécanique moderne et propre à Dakar, technicien sénégalais en uniforme effectuant un diagnostic avec valise électronique et outils précis, vue verticale 9:16.",
    wolofSnippet: "Sa auto ci loxo yu baax ak {businessName} !",
    hashtags: "#GarageDakar #AutoMotoSenegal #EntretienAutoDakar #SunuPost"
  }
};

const ICON_MAP: Record<string, React.ReactNode> = {
  Utensils: <Utensils className="w-5 h-5" />,
  Sparkles: <Sparkles className="w-5 h-5" />,
  Shirt: <Shirt className="w-5 h-5" />,
  Cake: <Cake className="w-5 h-5" />,
  ShoppingBag: <ShoppingBag className="w-5 h-5" />,
  Wrench: <Wrench className="w-5 h-5" />,
  PartyPopper: <PartyPopper className="w-5 h-5" />,
  Car: <Car className="w-5 h-5" />
};

export const AdminCategoriesView: React.FC<AdminCategoriesViewProps> = ({
  categories,
  allIdeas,
  onAddIdeaClick,
  onOpenAiForSector,
  onBroadcastSuccess
}) => {
  const [selectedSectorId, setSelectedSectorId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedIdeaId, setCopiedIdeaId] = useState<string | null>(null);

  // Broadcast Modal State
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastSectorId, setBroadcastSectorId] = useState<string>(
    categories[0]?.id || 'sec_restaurant'
  );
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    objective: 'Commandes WhatsApp urgentes',
    body: '',
    callToAction: 'Écrivez-nous sur WhatsApp pour commander directement',
    visualSuggestion: 'Photo commerciale nette sous lumière naturelle',
    detailedVisualPrompt: '',
    wolofSnippet: '',
    suggestedDay: 'Aujourd’hui (Immédiat)',
    suggestedTime: '12h00 - 14h00',
    hashtags: '#SunuPost #Kebetu #CommerceDakar'
  });
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastResult, setBroadcastResult] = useState<{
    success: boolean;
    message: string;
    count: number;
    sectorName?: string;
  } | null>(null);

  // Helper to open broadcast modal with pre-selected sector
  const openBroadcastForSector = (sectorId?: string) => {
    const targetId = sectorId && sectorId !== 'all' ? sectorId : (categories[0]?.id || 'sec_restaurant');
    setBroadcastSectorId(targetId);
    
    // Auto populate with sector preset
    const preset = SECTOR_PRESETS[targetId];
    if (preset) {
      setBroadcastForm({
        title: preset.title,
        objective: preset.objective,
        body: preset.body,
        callToAction: preset.callToAction,
        visualSuggestion: preset.visualSuggestion,
        detailedVisualPrompt: preset.detailedVisualPrompt,
        wolofSnippet: preset.wolofSnippet,
        suggestedDay: 'Aujourd’hui (Immédiat)',
        suggestedTime: '12h00 - 14h00',
        hashtags: preset.hashtags
      });
    } else {
      setBroadcastForm({
        title: '',
        objective: 'Commandes WhatsApp urgentes',
        body: '',
        callToAction: 'Écrivez-nous sur WhatsApp',
        visualSuggestion: 'Photo produit nette sous lumière naturelle',
        detailedVisualPrompt: '',
        wolofSnippet: '',
        suggestedDay: 'Aujourd’hui (Immédiat)',
        suggestedTime: '12h00 - 14h00',
        hashtags: '#SunuPost #Kebetu'
      });
    }
    setBroadcastResult(null);
    setShowBroadcastModal(true);
  };

  const loadPresetForCurrentSector = (sectorId: string) => {
    const preset = SECTOR_PRESETS[sectorId];
    if (preset) {
      setBroadcastForm({
        title: preset.title,
        objective: preset.objective,
        body: preset.body,
        callToAction: preset.callToAction,
        visualSuggestion: preset.visualSuggestion,
        detailedVisualPrompt: preset.detailedVisualPrompt,
        wolofSnippet: preset.wolofSnippet,
        suggestedDay: 'Aujourd’hui (Immédiat)',
        suggestedTime: '12h00 - 14h00',
        hashtags: preset.hashtags
      });
    }
  };

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastForm.title.trim() || !broadcastForm.body.trim()) return;

    setIsBroadcasting(true);
    setBroadcastResult(null);

    try {
      let adminToken = '';
      try {
        const saved = localStorage.getItem('sunupost_admin_session');
        if (saved) {
          const parsed = JSON.parse(saved);
          adminToken = parsed.token || parsed.adminToken || '';
        }
      } catch {}

      const json = await safeFetchJson('/api/admin/broadcast-sector', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { 'Authorization': `Bearer ${adminToken}`, 'x-admin-token': adminToken } : {})
        },
        body: JSON.stringify({
          sectorId: broadcastSectorId,
          ...broadcastForm
        })
      });

      if (json.success) {
        setBroadcastResult({
          success: true,
          message: json.message || 'Diffusion envoyée avec succès !',
          count: json.data?.recipientsCount || 0,
          sectorName: json.data?.sectorName
        });
        if (onBroadcastSuccess) {
          onBroadcastSuccess();
        }
      } else {
        setBroadcastResult({
          success: false,
          message: json.error?.message || (typeof json.error === 'string' ? json.error : 'Erreur lors de la diffusion.'),
          count: 0
        });
      }
    } catch (err) {
      setBroadcastResult({
        success: false,
        message: 'Erreur réseau lors de la diffusion.',
        count: 0
      });
    } finally {
      setIsBroadcasting(false);
    }
  };

  // Total ideas count across all categories
  const totalIdeasCount = allIdeas.length;

  // Filter categories by search
  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.sampleTags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Ideas to show based on selected sector
  const displayedIdeas = allIdeas.filter(idea => {
    const matchesSector = selectedSectorId === 'all' || idea.sectorId === selectedSectorId;
    const matchesSearch =
      idea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idea.body.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idea.hashtags.some(h => h.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSector && matchesSearch;
  });

  const handleCopyText = (idea: ContentIdea) => {
    navigator.clipboard.writeText(`${idea.title}\n\n${idea.body}\n\n${idea.hashtags.join(' ')}`);
    setCopiedIdeaId(idea.id);
    setTimeout(() => setCopiedIdeaId(null), 2500);
  };

  const selectedCategoryObj = categories.find(c => c.id === selectedSectorId);
  const targetCategoryObj = categories.find(c => c.id === broadcastSectorId);

  return (
    <div className="space-y-6">
      {/* Top Banner & Category Summary */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-2">
              <Layers className="w-3.5 h-3.5 text-emerald-600" />
              <span>Gestion des Secteurs d'Activité & Contenus</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Catégories d'Idées & Volumes de Publications
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Consultez le nombre d'idées produites par catégorie, la distribution sectorielle 100% étanche et diffusez des prompts flash par domaine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Super Admin Sector Broadcast Trigger Button */}
            <button
              onClick={() => openBroadcastForSector(selectedSectorId !== 'all' ? selectedSectorId : undefined)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Megaphone className="w-4 h-4 text-slate-950" />
              <span>Diffuser un Prompt par Catégorie</span>
            </button>

            <button
              onClick={() => onAddIdeaClick(selectedSectorId !== 'all' ? selectedSectorId : undefined)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Créer une Idée</span>
            </button>
          </div>
        </div>

        {/* Global Key Metrics for Categories */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="text-xs text-slate-500 font-semibold">Total Catégories</div>
            <div className="text-2xl font-black text-slate-900">{categories.length}</div>
            <div className="text-[10px] text-slate-400">Secteurs actifs au Sénégal</div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100">
            <div className="text-xs text-emerald-700 font-semibold">Total Idées Créées</div>
            <div className="text-2xl font-black text-emerald-900">{totalIdeasCount}</div>
            <div className="text-[10px] text-emerald-600">Publications sectorielles</div>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100">
            <div className="text-xs text-amber-700 font-semibold">Moyenne par Secteur</div>
            <div className="text-2xl font-black text-amber-900">
              {categories.length ? Math.round(totalIdeasCount / categories.length) : 0}
            </div>
            <div className="text-[10px] text-amber-600">Idées / catégorie</div>
          </div>

          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100">
            <div className="text-xs text-blue-700 font-semibold">Cloisonnement Métier</div>
            <div className="text-base font-black text-emerald-700 truncate flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>100% Étanche</span>
            </div>
            <div className="text-[10px] text-blue-600">Zéro fuite inter-domaines</div>
          </div>
        </div>
      </div>

      {/* Grid of Categories (Combien d'idées a été faite par catégorie) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Répartition du Nombre d'Idées par Catégorie</span>
          </h3>
          <span className="text-xs text-slate-500">Cliquez pour filtrer ou diffuser</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Option All */}
          <div
            onClick={() => setSelectedSectorId('all')}
            className={`p-4 rounded-3xl border transition-all cursor-pointer ${
              selectedSectorId === 'all'
                ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-emerald-500'
                : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`p-2.5 rounded-2xl ${selectedSectorId === 'all' ? 'bg-white/10 text-emerald-400' : 'bg-slate-100 text-slate-700'}`}>
                <Layers className="w-5 h-5" />
              </div>
              <span className={`text-xs font-black px-2.5 py-1 rounded-full ${selectedSectorId === 'all' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-100 text-slate-700'}`}>
                {totalIdeasCount} idées
              </span>
            </div>
            <div className="font-bold text-sm">Toutes les Catégories</div>
            <p className={`text-[11px] mt-1 ${selectedSectorId === 'all' ? 'text-slate-300' : 'text-slate-500'}`}>
              Vue globale sur l'ensemble du catalogue SunuPost
            </p>
          </div>

          {/* Individual Categories */}
          {categories.map(category => {
            const isSelected = selectedSectorId === category.id;
            const iconElement = ICON_MAP[category.icon] || <Sparkles className="w-5 h-5" />;
            const count = category.ideasCount || 0;

            return (
              <div
                key={category.id}
                className={`p-4 rounded-3xl border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-md ring-2 ring-emerald-400'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div onClick={() => setSelectedSectorId(category.id)} className="cursor-pointer">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`p-2.5 rounded-2xl ${isSelected ? 'bg-white/10 text-emerald-300' : 'bg-emerald-50 text-emerald-700'}`}>
                      {iconElement}
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-black px-2.5 py-1 rounded-full ${
                        isSelected
                          ? 'bg-emerald-400 text-emerald-950 font-bold'
                          : count > 0
                          ? 'bg-emerald-100 text-emerald-900 font-bold'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {count} {count > 1 ? 'idées' : 'idée'}
                      </span>
                    </div>
                  </div>

                  <div className="font-bold text-sm leading-snug">{category.name}</div>
                  <p className={`text-[11px] mt-1 line-clamp-2 ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                    {category.description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-current/10 flex items-center justify-between text-[11px]">
                  <span className={isSelected ? 'text-emerald-200' : 'text-slate-400'}>
                    {category.merchantsCount || 0} boutique(s)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openBroadcastForSector(category.id);
                      }}
                      className={`px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 transition ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                          : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                      }`}
                      title="Diffuser un prompt à tous les commerçants de cette catégorie"
                    >
                      <Radio className="w-3 h-3" />
                      <span>Diffuser</span>
                    </button>
                    <button
                      onClick={() => setSelectedSectorId(category.id)}
                      className={`font-bold flex items-center gap-0.5 cursor-pointer ${isSelected ? 'text-amber-300' : 'text-emerald-700'}`}
                    >
                      <span>Voir</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ideas Explorer for Selected Category */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>
                {selectedCategoryObj ? `Idées pour : ${selectedCategoryObj.name}` : 'Toutes les Idées de Publications'}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                {displayedIdeas.length} {displayedIdeas.length > 1 ? 'contenus' : 'contenu'}
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Modèles sectoriels étanches avec accroche commerciale, prompt visuel 9:16 et hashtags locaux.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Rechercher par mot-clé..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-500 focus:outline-none w-48 sm:w-64"
              />
            </div>

            {selectedSectorId !== 'all' && (
              <button
                onClick={() => openBroadcastForSector(selectedSectorId)}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-xs transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Diffuser à ce secteur</span>
              </button>
            )}
          </div>
        </div>

        {/* Ideas Grid */}
        {displayedIdeas.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
            <div className="text-slate-400 text-sm font-semibold">Aucune idée trouvée pour ce filtre.</div>
            <button
              onClick={() => onAddIdeaClick(selectedSectorId !== 'all' ? selectedSectorId : undefined)}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
            >
              Créer la première idée pour ce secteur
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedIdeas.map(idea => {
              const sectorObj = categories.find(c => c.id === idea.sectorId);

              return (
                <div
                  key={idea.id}
                  className="p-5 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white shadow-xs flex flex-col justify-between space-y-3 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {sectorObj?.name || idea.sectorId}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {idea.suggestedDay}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                      {idea.title}
                    </h4>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 line-clamp-3 leading-relaxed whitespace-pre-line font-sans">
                      {idea.body}
                    </div>

                    {idea.wolofSnippet && (
                      <div className="p-2 rounded-lg bg-amber-50 border border-amber-200/60 text-[11px] text-amber-900">
                        <span className="font-bold text-amber-800 mr-1">Wolof :</span>
                        « {idea.wolofSnippet} »
                      </div>
                    )}

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[10px] text-slate-600 font-mono">
                      <span className="font-bold text-slate-800">📸 Visuel :</span> {idea.visualSuggestion}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {idea.hashtags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => handleCopyText(idea)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1 transition cursor-pointer"
                    >
                      {copiedIdeaId === idea.id ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copié !</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copier</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SUPER ADMIN BROADCAST MODAL (DIFFUSION FLASH SECTORIELLE) */}
      {/* ========================================================================= */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <span>Diffusion Flash par Catégorie</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase">
                      Temps Réel
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Diffusez un prompt ou une idée de publication personnalisée à tous les commerçants du secteur sélectionné.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowBroadcastModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target Category Selector & Live Recipient Counter */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700">
                  1. Choisir la catégorie de diffusion :
                </label>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-black">
                  <Users className="w-3.5 h-3.5 text-emerald-700" />
                  <span>
                    {targetCategoryObj?.merchantsCount || 0} commerçant(s) concerné(s)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={broadcastSectorId}
                  onChange={(e) => {
                    const newSec = e.target.value;
                    setBroadcastSectorId(newSec);
                    loadPresetForCurrentSector(newSec);
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.merchantsCount || 0} boutique(s))
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => loadPresetForCurrentSector(broadcastSectorId)}
                  className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Charger le modèle pré-rempli</span>
                </button>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-amber-950">
                    Personnalisation dynamique activée pour chaque boutique :
                  </p>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Les variables <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold text-amber-900">{'{businessName}'}</code>, <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold text-amber-900">{'{neighborhood}'}</code> et <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold text-amber-900">{'{whatsappNumber}'}</code> seront automatiquement remplacées par les coordonnées réelles de chaque commerçant lors de l'affichage et du partage.
                  </p>
                </div>
              </div>
            </div>

            {/* Broadcast Form */}
            <form onSubmit={handleBroadcastSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Titre de la publication / prompt *</label>
                <input
                  type="text"
                  required
                  value={broadcastForm.title}
                  onChange={e => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  placeholder="Ex : Menu Déjeuner Express & Livraison Chaude"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Objectif commercial visé</label>
                  <input
                    type="text"
                    value={broadcastForm.objective}
                    onChange={e => setBroadcastForm({ ...broadcastForm, objective: e.target.value })}
                    placeholder="Ex : Commandes WhatsApp urgentes"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Appel à l'action (CTA)</label>
                  <input
                    type="text"
                    value={broadcastForm.callToAction}
                    onChange={e => setBroadcastForm({ ...broadcastForm, callToAction: e.target.value })}
                    placeholder="Ex : Écrivez-nous sur WhatsApp"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Texte prêt à poster (Prompt) *</label>
                <textarea
                  required
                  rows={4}
                  value={broadcastForm.body}
                  onChange={e => setBroadcastForm({ ...broadcastForm, body: e.target.value })}
                  placeholder="Rédigez le texte du prompt en utilisant {businessName}, {neighborhood}, etc."
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed text-slate-900 font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Touche Wolof (authentique)</label>
                  <input
                    type="text"
                    value={broadcastForm.wolofSnippet}
                    onChange={e => setBroadcastForm({ ...broadcastForm, wolofSnippet: e.target.value })}
                    placeholder="Ex : Ñam bu neex te garaw ci {businessName} !"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Hashtags locaux</label>
                  <input
                    type="text"
                    value={broadcastForm.hashtags}
                    onChange={e => setBroadcastForm({ ...broadcastForm, hashtags: e.target.value })}
                    placeholder="#SunuPost #Dakar #Kebetu"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Suggestion & cadrage visuel (Format 9:16)</label>
                <input
                  type="text"
                  value={broadcastForm.visualSuggestion}
                  onChange={e => setBroadcastForm({ ...broadcastForm, visualSuggestion: e.target.value })}
                  placeholder="Ex : Gros plan fumant d'un plat sur table soignée, lumière naturelle"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              {/* Result Notice */}
              {broadcastResult && (
                <div
                  className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                    broadcastResult.success
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-rose-50 text-rose-900 border border-rose-200'
                  }`}
                >
                  {broadcastResult.success ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <span>{broadcastResult.message}</span>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  Fermer
                </button>

                <button
                  type="submit"
                  disabled={isBroadcasting}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 text-xs font-black flex items-center gap-2 shadow-sm transition active:scale-95 cursor-pointer"
                >
                  {isBroadcasting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Diffusion en cours...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-slate-950" />
                      <span>
                        Diffuser immédiatement à ({targetCategoryObj?.merchantsCount || 0}) commerçant(s)
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
