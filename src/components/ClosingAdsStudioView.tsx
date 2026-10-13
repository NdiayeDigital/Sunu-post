import React, { useState } from 'react';
import {
  Sparkles,
  Video,
  MessageCircle,
  Share2,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Copy,
  Check,
  Smartphone,
  Layers,
  HelpCircle,
  TrendingUp,
  Clock,
  Target,
  FileText,
  Eye,
  Send,
  Zap,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import {
  CLOSING_ADS_PRINCIPLES,
  CLOSING_ADS_BLOCKS,
  CLOSING_ADS_FORMATS,
  CLOSING_ADS_REAL_EXAMPLES,
  TIKTOK_ALGORITHM_STUDY,
  CHANNEL_NORMS,
  CLOSING_ADS_CHECKLIST_ITEMS,
  AdFormatTemplate,
  ChannelNorm,
  TikTokAlgorithmInsight
} from '../data/closingAdsGuide';
import { User, BusinessProfile } from '../types';
import { safeFetchJson } from '../utils/safeFetch';

interface ClosingAdsStudioViewProps {
  currentUser: User;
  profile: BusinessProfile | null;
  onSelectContent?: (text: string) => void;
  onOpenWhatsAppSupport?: () => void;
}

export const ClosingAdsStudioView: React.FC<ClosingAdsStudioViewProps> = ({
  currentUser,
  profile,
  onSelectContent,
  onOpenWhatsAppSupport
}) => {
  const [activeTab, setActiveTab] = useState<'norms' | 'generator' | 'formats' | 'examples' | 'tiktok' | 'checklist'>('generator');
  const [selectedChannel, setSelectedChannel] = useState<'TIKTOK' | 'WHATSAPP' | 'FACEBOOK' | 'INSTAGRAM'>('TIKTOK');
  const [productName, setProductName] = useState(profile?.keyOffers?.[0] || 'Modèle Bazin Riche 2026');
  const [productPrice, setProductPrice] = useState('18 500 FCFA');
  const [targetAudienceInput, setTargetAudienceInput] = useState(profile?.targetAudience || 'Femmes actives et élégantes à Dakar & Thiès');
  const [mainObjection, setMainObjection] = useState('Qualité du tissu et délai de livraison');
  const [selectedFormatId, setSelectedFormatId] = useState<string>('fmt_pas');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checklistChecks, setChecklistChecks] = useState<Record<string, boolean>>({});
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiGeneratedData, setAiGeneratedData] = useState<{
    channelName: string;
    idealDuration: string;
    ratio: string;
    hook3s: string;
    wolofHook: string;
    actionPlan: string;
    caption: string;
    algorithmTip: string;
    urgencyAngle: string;
  } | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const toggleChecklistItem = (id: string) => {
    setChecklistChecks(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const checkedCount = Object.values(checklistChecks).filter(Boolean).length;
  const checklistScore = Math.round((checkedCount / CLOSING_ADS_CHECKLIST_ITEMS.length) * 100);

  // Dynamic Generator based on channel & sector
  const currentFormat = CLOSING_ADS_FORMATS.find(f => f.id === selectedFormatId) || CLOSING_ADS_FORMATS[0];

  const generateDynamicScript = () => {
    const businessName = profile?.businessName || 'Notre boutique';
    const sectorName = profile?.sectorId === 'sec_mode' ? 'Mode & Prêt-à-porter'
      : profile?.sectorId === 'sec_beaute' ? 'Beauté & Cosmétique'
      : profile?.sectorId === 'sec_restauration' ? 'Restauration & Boissons'
      : profile?.sectorId === 'sec_electronique' ? 'High-Tech & Gadgets'
      : 'Commerce & Services';

    if (selectedChannel === 'TIKTOK') {
      return {
        channelName: 'TikTok (Script Vidéo 9:16)',
        idealDuration: '18 à 28 secondes (Completion Rate optimal)',
        ratio: 'Format vertical 9:16 (1080x1920)',
        hook3s: `Arrêtez de gaspiller votre argent dans des ${productName.toLowerCase()} qui s'abîment au bout de deux jours. Regardez la différence ici !`,
        actionPlan: `0:00-0:03 : Plan serré direct sur le produit tenu en main. Aucun logo. Énergie vocale immédiate.\n0:03-0:12 : Démonstration sans artifice montrant la qualité, la texture ou le fonctionnement.\n0:12-0:20 : Mention du prix transparent (${productPrice}) et livraison rapide Dakar & régions avec vérification avant paiement.\n0:20-0:25 : CTA verbal : « Écris COMMANDE en commentaire pour recevoir le lien direct ! »`,
        caption: `Vous hésitez encore ? Voici pourquoi nos clientes à Dakar ont fait ce choix 🇸🇳 Livraison express disponible. Écrivez « COMMANDE » pour recevoir le lien ! #${profile?.sectorId || 'business'} #DakarCommerce #SenegalTikTok #VenteEnLigne`,
        algorithmTip: 'TikTok récompense le taux de complétion (>30%). Gardez le rythme rapide, sous-titrez avec l\'outil natif TikTok dans la safe zone (centre écran), et épinglez un commentaire contenant le prix et le lien WhatsApp.'
      };
    }

    if (selectedChannel === 'WHATSAPP') {
      return {
        channelName: 'Statut WhatsApp (Vente directe)',
        idealDuration: '2 à 3 diapositives (Lecture 5 secondes)',
        ratio: 'Format vertical 9:16 ou photo réelle nette',
        hook3s: `🚨 Arrivage limité ce matin chez ${businessName} !`,
        actionPlan: `Diapo 1 (Photo / Vidéo réelle du produit) :\n« ${productName} — Finitions soignées. Disponible immédiatement. »\n\nDiapo 2 (Détail de l'offre) :\n« Prix exceptionnel : ${productPrice}\n🚚 Livraison Plateau, Almadies, Parcelles, Guédiawaye cet après-midi.\n✅ Payez après avoir vérifié le colis (Wave / Espèces). »\n\nDiapo 3 (CTA) :\n« Répondez directement à ce statut avec "MOI" pour réserver le vôtre avant épuisement du stock ! »`,
        caption: `Répondez à ce statut avec "MOI" pour être servi en priorité.`,
        algorithmTip: 'Les statuts WhatsApp sont vus par votre audience la plus chaude. Publiez entre 11h30 et 13h00 (pause déjeuner) ou entre 18h30 et 21h00. Ne dépassez pas 4 statuts par jour pour ne pas fatiguer vos contacts.'
      };
    }

    if (selectedChannel === 'FACEBOOK') {
      return {
        channelName: 'Facebook Ads & Post de Page',
        idealDuration: 'Texte aéré de 120 à 250 mots',
        ratio: 'Format Carré 1:1 (1080x1080) ou 4:5 vertical',
        hook3s: `Combien de fois avez-vous commandé un produit en ligne à Dakar pour vous retrouver déçu à l'ouverture du colis ?`,
        actionPlan: `Structure en 6 blocs :\n1. ACCROCHE : Le problème de confiance lors des achats en ligne au Sénégal.\n2. AGITATION : La déception de payer pour un article qui ne ressemble pas aux photos de catalogue.\n3. SOLUTION : Chez ${businessName}, chaque ${productName} est vérifié pièce par pièce avant expédition.\n4. PREUVE : « Déjà plus de 80 commandes livrées ce mois-ci sans aucun retour négatif. »\n5. LEVER L'OBJECTION : Vous avez le droit d'ouvrir le paquet devant le livreur avant de valider votre paiement Wave ou OM.\n6. APPEL À L'ACTION : Cliquez sur le bouton WhatsApp ci-dessous ou commentez « INFOS » pour réserver à ${productPrice}.`,
        caption: `Prix : ${productPrice} | Livraison garantie sous 24h partout à Dakar. Commandez en toute sécurité via le bouton WhatsApp officiel ci-dessous.`,
        algorithmTip: 'Sur Facebook, l\'algorithme pénalise les liens externes dans le corps du texte. Utilisez le bouton d\'action officiel WhatsApp ou invitez les gens à commenter un mot-clé précis pour générer de l\'engagement organique.'
      };
    }

    return {
      channelName: 'Instagram (Reels & Carrousel)',
      idealDuration: 'Reel de 15 à 30s ou Carrousel de 4 à 6 slides',
      ratio: 'Reel 9:16 (1080x1920) / Carrousel 4:5 (1080x1350)',
      hook3s: `Ce détail que personne ne vous montre sur le ${productName}... Regardez de près.`,
      actionPlan: `Slide 1 : Accroche visuelle forte en haute résolution.\nSlide 2 : Le problème commun résolu.\nSlide 3 : Zoom sur la matière et les détails authentiques.\nSlide 4 : Témoignage / capture écran d'un message client satisfait.\nSlide 5 : Offre claire (${productPrice} + options de livraison).\nSlide 6 : « Envoyez "DISPO" en message privé (DM) pour réserver. »`,
      caption: `Qualité certifiée pour nos clients exigeants ✨ Disponible dès aujourd'hui chez ${businessName}. Envoyez « DISPO » en DM pour recevoir les photos détaillées et les tailles encore en stock.`,
      algorithmTip: 'Instagram privilégie les sauvegardes et les partages en DM. Encouragez vos abonnés à enregistrer le post pour plus tard ou à écrire un mot-clé précis en DM pour déclencher une conversation de closing.'
    };
  };

  const handleGenerateWithGemini = async () => {
    setIsGeneratingAI(true);
    try {
      const json = await safeFetchJson('/api/closing-ads/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: selectedChannel,
          productName: productName || 'Article Tendance',
          productPrice: productPrice || '15 000 FCFA',
          targetAudience: targetAudienceInput || 'Clients à Dakar',
          mainObjection: mainObjection || 'Qualité et garantie',
          businessName: profile?.businessName || 'Notre boutique',
          whatsappNumber: profile?.whatsappNumber || '+221 77 000 00 00'
        })
      });
      if (json.success && json.data) {
        setAiGeneratedData(json.data);
        setIsGeneratingAI(false);
        return;
      }
    } catch (err) {
      console.warn('Error generating AI ads script:', err);
    }

    // Fallback
    const base = generateDynamicScript();
    setAiGeneratedData({
      ...base,
      wolofHook: `Boul jënd fénéne bala nga xool li ! Qualité bi dafa wóor tey yor boppam.`,
      urgencyAngle: `Départs de livraison cet après-midi partout à Dakar.`
    });
    setIsGeneratingAI(false);
  };

  const generatedData = aiGeneratedData || generateDynamicScript();

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-800/40 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold mb-3 uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Méthode Al Amin Ecom • Publicités qui Closent
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            Studio Publicitaire & Étude Algorithmique
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 font-normal leading-relaxed">
            Créez des publications conformes aux normalités des réseaux sociaux (TikTok, WhatsApp, Facebook, Instagram) et optimisées pour l’algorithme TikTok pour transformer vos vues en commandes fermes.
          </p>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="bg-white/10 px-3 py-1 rounded-lg text-emerald-200 border border-white/10">
              ⚡ Règle des 3 secondes (Oren Klaff)
            </span>
            <span className="bg-white/10 px-3 py-1 rounded-lg text-amber-200 border border-white/10">
              🎯 Architecture en 6 blocs
            </span>
            <span className="bg-white/10 px-3 py-1 rounded-lg text-blue-200 border border-white/10">
              📈 Algorithme TikTok décrypté
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200">
        <button
          onClick={() => setActiveTab('generator')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'generator'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Générateur Multi-Canal</span>
        </button>

        <button
          onClick={() => setActiveTab('tiktok')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'tiktok'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-rose-400" />
          <span>Algorithme TikTok</span>
        </button>

        <button
          onClick={() => setActiveTab('norms')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'norms'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Smartphone className="w-4 h-4 text-blue-400" />
          <span>Normalités des Canaux</span>
        </button>

        <button
          onClick={() => setActiveTab('formats')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'formats'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4 text-amber-500" />
          <span>5 Formats qui Closent</span>
        </button>

        <button
          onClick={() => setActiveTab('examples')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'examples'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4 text-emerald-500" />
          <span>Exemples Réels Réussis</span>
        </button>

        <button
          onClick={() => setActiveTab('checklist')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'checklist'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-purple-400" />
          <span>Checklist Avant Post ({checkedCount}/{CLOSING_ADS_CHECKLIST_ITEMS.length})</span>
        </button>
      </div>

      {/* TAB 1: DYNAMIC GENERATOR */}
      {activeTab === 'generator' && (
        <div className="space-y-6">
          {/* Channel Selector */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-600" />
              1. Choisissez le canal où vous souhaitez publier
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'TIKTOK', label: 'TikTok Video (9:16)', icon: Video, color: 'text-rose-600 bg-rose-50 border-rose-200' },
                { id: 'WHATSAPP', label: 'Statut WhatsApp', icon: MessageCircle, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
                { id: 'FACEBOOK', label: 'Facebook Post & Ads', icon: Share2, color: 'text-blue-600 bg-blue-50 border-blue-200' },
                { id: 'INSTAGRAM', label: 'Instagram Reel/Post', icon: Smartphone, color: 'text-purple-600 bg-purple-50 border-purple-200' }
              ].map(ch => (
                <button
                  key={ch.id}
                  onClick={() => setSelectedChannel(ch.id as any)}
                  className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                    selectedChannel === ch.id
                      ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <ch.icon className={`w-5 h-5 mb-2 ${selectedChannel === ch.id ? 'text-emerald-700' : 'text-slate-500'}`} />
                  <span className="font-bold text-xs sm:text-sm text-slate-900 block leading-tight">{ch.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Product & Parameter Form */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Produit / Prestation à mettre en avant
              </label>
              <input
                type="text"
                value={productName}
                onChange={e => setProductName(e.target.value)}
                placeholder="Ex: Robe Bazin riche brodée, Écouteurs sans fil..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 outline-hidden font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Prix & Conditions de paiement
              </label>
              <input
                type="text"
                value={productPrice}
                onChange={e => setProductPrice(e.target.value)}
                placeholder="Ex: 15 000 FCFA (Wave / OM acceptés)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 outline-hidden font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Public cible spécifique
              </label>
              <input
                type="text"
                value={targetAudienceInput}
                onChange={e => setTargetAudienceInput(e.target.value)}
                placeholder="Ex: Femmes de 22-45 ans à Dakar, Entrepreneurs..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 outline-hidden font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Principale objection du client à neutraliser
              </label>
              <input
                type="text"
                value={mainObjection}
                onChange={e => setMainObjection(e.target.value)}
                placeholder="Ex: Est-ce de la vraie qualité ? Est-ce que ça va durer ?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 outline-hidden font-medium"
              />
            </div>
          </div>

          {/* Action Trigger for Gemini AI */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleGenerateWithGemini}
              disabled={isGeneratingAI}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2.5 cursor-pointer"
            >
              {isGeneratingAI ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Génération en direct avec l'IA Gemini (Al Amin Ecom)...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>✨ Générer Accroches Sénégalaises, Touche Wolof & Script avec l'IA</span>
                </>
              )}
            </button>
            {aiGeneratedData && (
              <span className="text-xs text-emerald-700 font-bold bg-emerald-100/80 px-3.5 py-2 rounded-xl flex items-center gap-1.5 border border-emerald-300">
                <Check className="w-4 h-4 text-emerald-600" />
                Script généré en direct par l'IA
              </span>
            )}
          </div>

          {/* Generated Result Card */}
          <div className="bg-white rounded-2xl border border-emerald-200 shadow-md overflow-hidden">
            <div className="bg-emerald-900 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-300 block">
                  Script Adapté aux Normes & Algorithmes
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <span>{generatedData.channelName}</span>
                  <span className="text-xs bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded-md font-normal">
                    {generatedData.ratio}
                  </span>
                </h3>
              </div>

              <button
                onClick={() => handleCopy('full_script', `${generatedData.hook3s}\n\n${(generatedData as any).wolofHook ? `[Wolof Sniper] : ${(generatedData as any).wolofHook}\n\n` : ''}${generatedData.actionPlan}\n\n${generatedData.caption}`)}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                {copiedId === 'full_script' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Copié dans le presse-papier !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier le script complet</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 text-slate-800">
              {/* Hook */}
              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black uppercase text-amber-900 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-600" />
                    Hook / Accroche (Les 3 premières secondes)
                  </span>
                  <button
                    onClick={() => handleCopy('hook_text', generatedData.hook3s)}
                    className="text-xs text-amber-800 hover:text-amber-950 font-semibold cursor-pointer"
                  >
                    {copiedId === 'hook_text' ? 'Copié !' : 'Copier'}
                  </button>
                </div>
                <p className="text-sm font-bold text-slate-900 italic">
                  « {generatedData.hook3s} »
                </p>
              </div>

              {/* Wolof Hook if available */}
              {(generatedData as any).wolofHook && (
                <div className="p-4 rounded-xl bg-emerald-50/90 border border-emerald-300">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black uppercase text-emerald-950 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Variante Wolof Sniper (Proximité & Teranga locale)
                    </span>
                    <button
                      onClick={() => handleCopy('wolof_hook', (generatedData as any).wolofHook)}
                      className="text-xs text-emerald-800 hover:text-emerald-950 font-semibold cursor-pointer"
                    >
                      {copiedId === 'wolof_hook' ? 'Copié !' : 'Copier'}
                    </button>
                  </div>
                  <p className="text-sm font-bold text-emerald-950 italic">
                    « {(generatedData as any).wolofHook} »
                  </p>
                </div>
              )}

              {/* Action Plan / Body */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-black uppercase text-slate-700 block mb-2">
                  Déroulé du contenu (Architecture en Blocs)
                </span>
                <pre className="text-xs sm:text-sm font-sans whitespace-pre-wrap text-slate-800 leading-relaxed">
                  {generatedData.actionPlan}
                </pre>
              </div>

              {/* Caption & Hashtags */}
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
                <span className="text-xs font-black uppercase text-emerald-900 block mb-1">
                  Légende prête à coller & Mots-clés SEO
                </span>
                <p className="text-xs sm:text-sm text-slate-800 font-medium">
                  {generatedData.caption}
                </p>
              </div>

              {/* Algorithmic Advice */}
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-900">
                  <span className="font-bold block mb-0.5">Conseil Algorithme Spécifique :</span>
                  <p className="leading-relaxed">{generatedData.algorithmTip}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TIKTOK ALGORITHM DEEP DIVE */}
      {activeTab === 'tiktok' && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h2 className="text-lg font-black text-slate-900 mb-1 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-rose-600" />
              Étude Approfondie de l'Algorithme TikTok (Pour Toi / FYP)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mb-6">
              Comprendre les 5 signaux clés qui déclenchent la viralité et la conversion commerciale au Sénégal.
            </p>

            {/* 5 Ranking Factors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TIKTOK_ALGORITHM_STUDY.map((factor, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black text-slate-900 uppercase">
                      {factor.rankingSignal}
                    </span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                      factor.weight === 'CRITIQUE' ? 'bg-rose-100 text-rose-800 border-rose-200' : 'bg-amber-100 text-amber-800 border-amber-200'
                    }`}>
                      {factor.weight}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                    {factor.description}
                  </p>
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium mb-2">
                    <span className="font-bold">Technique concrète : </span>
                    {factor.actionableTechnique}
                  </div>
                  <div className="p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-[11px]">
                    <span className="font-bold">Application Sénégal : </span>
                    {factor.localApplicationSenegal}
                  </div>
                </div>
              ))}
            </div>

            {/* Senegal Specific TikTok Strategy */}
            <div className="mt-6 p-5 rounded-xl bg-slate-900 text-white">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" />
                Spécificité du Marché Sénégalais sur TikTok (Al Amin Ecom)
              </h3>
              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                Au Sénégal, TikTok est le canal d'acquisition organique n°1 pour le e-commerce et les commerces de proximité. Les acheteurs veulent voir les vrais colis, les livreurs à moto et les essayages authentiques avant de commander sur WhatsApp.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                  <span className="text-[11px] font-bold text-amber-400 block mb-1">Horaires idéaux Dakar</span>
                  <p className="text-xs text-slate-300">
                    12h30 - 14h00 • 18h30 - 20h00 • 21h30 - 23h30
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                  <span className="text-[11px] font-bold text-emerald-400 block mb-1">Format vidéo conseillé</span>
                  <p className="text-xs text-slate-300">
                    18 à 28 secondes (Completion Rate optimal)
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                  <span className="text-[11px] font-bold text-blue-400 block mb-1">Stratégie Audio</span>
                  <p className="text-xs text-slate-300">
                    Sons tendances locaux (mbalax/afrobeats) à 10% de volume avec voix claire
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHANNEL NORMS & COMPLIANCE */}
      {activeTab === 'norms' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {CHANNEL_NORMS.map(norm => (
              <div key={norm.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white">{norm.name}</h3>
                    <p className="text-[11px] text-slate-300">{norm.badge}</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-600 text-white">
                    {norm.recommendedAspect}
                  </span>
                </div>

                <div className="p-5 space-y-4 text-xs sm:text-sm">
                  <div>
                    <span className="font-bold text-slate-900 block mb-1 text-xs uppercase tracking-wider">
                      🎯 Règles d'Or Spécifiques :
                    </span>
                    <ul className="space-y-1.5 text-slate-700">
                      {norm.proTips.map((tip, rIdx) => (
                        <li key={rIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                    <span className="font-bold block mb-1">⚡ Clé de l'algorithme :</span>
                    <p>{norm.algorithmKey}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs">
                    <span className="font-bold block mb-1">❌ Erreurs fréquentes à bannir :</span>
                    <ul className="space-y-1 mt-1">
                      {norm.mistakesToAvoid.map((mistake, mIdx) => (
                        <li key={mIdx} className="flex items-center gap-1.5 text-rose-800">
                          <span>•</span>
                          <span>{mistake}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="text-[11px] text-slate-500 font-medium pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span>Heures idéales Sénégal : {norm.bestPostingHoursSenegal.join(' | ')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: 5 CLOSING FORMATS */}
      {activeTab === 'formats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CLOSING_ADS_FORMATS.map((fmt, idx) => (
              <div key={fmt.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between hover:shadow-md transition">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      Format #{idx + 1}
                    </span>
                    <span className="text-[11px] font-medium text-emerald-700">
                      {fmt.channelLabel}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-1">
                    {fmt.name}
                  </h3>
                  <p className="text-xs text-slate-500 mb-3 italic">
                    Inspiré par : {fmt.inspiredBy}
                  </p>
                  <p className="text-xs text-slate-700 mb-4 leading-relaxed">
                    {fmt.whenToUse}
                  </p>

                  <div className="space-y-1.5 mb-4">
                    <span className="text-[11px] font-bold text-slate-800 uppercase block">Structure :</span>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div><span className="font-semibold text-slate-900">1. Accroche :</span> {fmt.structure.hook}</div>
                      <div><span className="font-semibold text-slate-900">2. Problème :</span> {fmt.structure.body}</div>
                      <div><span className="font-semibold text-slate-900">3. Solution :</span> {fmt.structure.solution}</div>
                      <div><span className="font-semibold text-slate-900">4. Preuve :</span> {fmt.structure.proof}</div>
                      <div><span className="font-semibold text-slate-900">5. Réfutation :</span> {fmt.structure.objectionHandling}</div>
                      <div><span className="font-semibold text-slate-900">6. CTA :</span> {fmt.structure.cta}</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px]">Canal : {fmt.channelLabel}</span>
                  <button
                    onClick={() => {
                      setSelectedFormatId(fmt.id);
                      setActiveTab('generator');
                    }}
                    className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>Utiliser</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: REAL EXAMPLES */}
      {activeTab === 'examples' && (
        <div className="space-y-6">
          <div className="space-y-5">
            {CLOSING_ADS_REAL_EXAMPLES.map(ex => (
              <div key={ex.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white">{ex.title}</h3>
                    <p className="text-[11px] text-slate-300">Secteur : {ex.targetSector}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {ex.applicableChannels.map((ch, chIdx) => (
                      <span key={chIdx} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                        {ch}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase text-slate-700">Texte Intégral Rédigé :</span>
                      <button
                        onClick={() => handleCopy(ex.id, ex.fullCopy)}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedId === ex.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copié !</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copier le texte</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm whitespace-pre-line text-slate-800 leading-relaxed font-sans">
                      {ex.fullCopy}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-bold uppercase text-slate-700 block">
                      Décomposition Analytique :
                    </span>
                    <div className="space-y-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                        <span className="font-bold block">1. Hook :</span>
                        {ex.structureBreakdown.hook}
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-800">
                        <span className="font-bold block">2. Solution :</span>
                        {ex.structureBreakdown.solution}
                      </div>
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                        <span className="font-bold block">3. Preuve :</span>
                        {ex.structureBreakdown.proof}
                      </div>
                      <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-900">
                        <span className="font-bold block">4. Objection :</span>
                        {ex.structureBreakdown.objectionHandling}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: INTERACTIVE CHECKLIST */}
      {activeTab === 'checklist' && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Checklist Interactive avant Publication (10 points Al Amin Ecom)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Cochez chaque point avant d'appuyer sur « Publier ». Si vous atteignez 80%+, votre publicité est prête à générer des ventes.
                </p>
              </div>

              <div className="text-right">
                <span className="text-2xl font-black text-emerald-700 block">
                  {checklistScore}%
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {checkedCount} sur {CLOSING_ADS_CHECKLIST_ITEMS.length} validés
                </span>
              </div>
            </div>

            <div className="w-full bg-slate-100 rounded-full h-2.5 mb-6 overflow-hidden">
              <div
                className={`h-2.5 transition-all duration-300 ${
                  checklistScore >= 80 ? 'bg-emerald-600' : checklistScore >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${checklistScore}%` }}
              ></div>
            </div>

            <div className="space-y-3">
              {CLOSING_ADS_CHECKLIST_ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => toggleChecklistItem(item.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                    checklistChecks[item.id]
                      ? 'bg-emerald-50/60 border-emerald-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                    checklistChecks[item.id]
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 bg-white'
                  }`}>
                    {checklistChecks[item.id] && <Check className="w-3.5 h-3.5" />}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">
                        {idx + 1}. {item.label}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase">
                        {item.source}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {checklistScore >= 80 ? (
              <div className="mt-6 p-4 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-950 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <div className="text-xs sm:text-sm font-bold">
                  Félicitations ! Votre publicité respecte les normalités et les standards de closing. Vous pouvez la diffuser en toute confiance.
                </div>
              </div>
            ) : (
              <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                <div className="text-xs text-amber-900 font-medium">
                  Complétez les points restants pour maximiser votre taux de conversion et éviter de brûler votre budget ou vos contacts.
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
