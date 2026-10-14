import React, { useState, useMemo } from 'react';
import {
  MessageCircle,
  Sparkles,
  Copy,
  Check,
  Send,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Smartphone,
  CheckCircle2,
  RefreshCw,
  Zap,
  Tag,
  Store,
  BookOpen,
  Search,
  AlertTriangle,
  FileText,
  Lightbulb,
  Users,
  Flame
} from 'lucide-react';
import { BusinessProfile, User, Subscription } from '../types';
import {
  CLOSING_SITUATIONS,
  CLOSING_PRINCIPLES,
  CLOSING_CATEGORIES,
  ClosingSituation
} from '../data/closingReferenceGuide';
import { safeFetchJson } from '../utils/safeFetch';
import { WhatsAppBroadcastTab } from './closing/WhatsAppBroadcastTab';
import { ClosingAdsStudioView } from './ClosingAdsStudioView';

interface ClosingAssistantViewProps {
  currentUser: User;
  profile: BusinessProfile | null;
  subscription: Subscription | null;
  onNavigateToTab?: (tab: string) => void;
  defaultSubTab?: 'generator' | 'broadcast' | 'directory' | 'principles' | 'ads';
}

interface ClosingResponseOption {
  id: string;
  title: string;
  strategyBadge: string;
  strategyColor: string;
  sourceBook?: string;
  author?: string;
  responseText: string;
  explanation: string;
  errorToAvoid?: string;
  recommendedFor: string;
}

const COMMON_OBJECTIONS = [
  {
    id: 'sit_01',
    situationNumber: 1,
    label: '💰 #1 C\'est trop cher / Waagnil ma',
    author: 'Zig Ziglar & Brian Tracy',
    clientText: 'Bonjour, le produit me plaît bien mais je trouve que le prix est un peu trop cher. Est-ce que vous pouvez faire un geste ou diminuer le prix ?'
  },
  {
    id: 'sit_15',
    situationNumber: 15,
    label: '⏳ #15 Je vais réfléchir / Je vous reviens',
    author: 'Zig Ziglar',
    clientText: 'D\'accord merci pour les informations, je vais réfléchir un peu et voir avec mes proches, puis je vous reviens plus tard.'
  },
  {
    id: 'sit_25',
    situationNumber: 25,
    label: '👻 #25 Ghosting / Ne répond plus',
    author: 'Chris Voss',
    clientText: '(Le prospect a lu les informations et ne répond plus depuis plusieurs heures après avoir reçu le devis).'
  },
  {
    id: 'sit_36',
    situationNumber: 36,
    label: '📩 #36 DM sec "C\'est combien ?"',
    author: 'Daniel Pink',
    clientText: 'Prix svp ? C\'est combien ?'
  },
  {
    id: 'sit_26',
    situationNumber: 26,
    label: '⚖️ #26 Moins cher chez un concurrent',
    author: 'Alex Hormozi',
    clientText: 'J\'ai vu exactement le même article à 3 000 FCFA moins cher chez une autre boutique en ligne.'
  },
  {
    id: 'sit_40',
    situationNumber: 40,
    label: '💳 #40 Paiement à la réception seulement',
    author: 'Brian Tracy',
    clientText: 'Moi je ne paie rien d\'avance par Wave. Je veux seulement payer en espèces après avoir vu et touché le colis chez moi.'
  },
  {
    id: 'sit_12',
    situationNumber: 12,
    label: '📦 #12 Peur d\'une photo non conforme',
    author: 'Alex Hormozi',
    clientText: 'Est-ce que c\'est la même qualité que sur la photo ? J\'ai déjà été déçu par d\'autres vendeurs.'
  },
  {
    id: 'sit_05',
    situationNumber: 5,
    label: '🤝 #5 Remise "juste pour voir"',
    author: 'Chris Voss',
    clientText: 'Faites-moi un geste de 2 000 FCFA et je prends tout de suite.'
  },
  {
    id: 'sit_48',
    situationNumber: 48,
    label: '⚡ #48 Ultimatum "Ce prix ou rien"',
    author: 'Chris Voss',
    clientText: 'C\'est ce prix à prendre ou à laisser, sinon je laisse tomber !'
  }
];

export const ClosingAssistantView: React.FC<ClosingAssistantViewProps> = ({
  currentUser,
  profile,
  subscription,
  onNavigateToTab,
  defaultSubTab = 'generator'
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'generator' | 'broadcast' | 'directory' | 'principles' | 'ads'>(defaultSubTab);
  const [clientMessage, setClientMessage] = useState('');
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [tone, setTone] = useState<'direct' | 'wolof' | 'urgence' | 'empathique'>('direct');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResponses, setGeneratedResponses] = useState<ClosingResponseOption[] | null>(null);
  const [detectedSituation, setDetectedSituation] = useState<{ number: number; title: string; author: string; sourceBook: string; errorToAvoid: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Directory filter & search state
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const businessName = profile?.businessName || 'notre boutique';
  const whatsappNumber = profile?.whatsappNumber || currentUser.phone || '+221 77 000 00 00';
  const locationName = profile?.neighborhood || 'Dakar';

  // Filter 50 situations
  const filteredSituations = useMemo(() => {
    return CLOSING_SITUATIONS.filter(sit => {
      const matchesCategory = selectedCategory === 'all' || sit.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;

      const query = searchQuery.toLowerCase();
      return (
        sit.title.toLowerCase().includes(query) ||
        sit.clientObjection.toLowerCase().includes(query) ||
        sit.author.toLowerCase().includes(query) ||
        sit.sourceBook.toLowerCase().includes(query) ||
        sit.strategy.toLowerCase().includes(query) ||
        sit.keywords.some(k => k.toLowerCase().includes(query)) ||
        sit.number.toString() === query
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleSelectQuickObjection = (item: typeof COMMON_OBJECTIONS[0]) => {
    setClientMessage(item.clientText);
    const sit = CLOSING_SITUATIONS.find(s => s.number === item.situationNumber);
    if (sit) {
      setDetectedSituation({
        number: sit.number,
        title: sit.title,
        author: sit.author,
        sourceBook: sit.sourceBook,
        errorToAvoid: sit.errorToAvoid
      });
    }
  };

  const handleLoadSituationIntoGenerator = (situation: ClosingSituation) => {
    setClientMessage(situation.clientObjection);
    setDetectedSituation({
      number: situation.number,
      title: situation.title,
      author: situation.author,
      sourceBook: situation.sourceBook,
      errorToAvoid: situation.errorToAvoid
    });
    setActiveSubTab('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateClosing = async () => {
    if (!clientMessage.trim()) return;
    setIsGenerating(true);

    try {
      const json = await safeFetchJson('/api/closing/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientMessage,
          productName: productName || 'l\'article sélectionné',
          price: price || 'le tarif indiqué',
          tone,
          businessName,
          whatsappNumber,
          locationName
        })
      });

      if (json.success && json.data) {
        setGeneratedResponses(json.data);
        if (json.matchedSituation) {
          setDetectedSituation(json.matchedSituation);
        }
        setIsGenerating(false);
        return;
      }
    } catch (err) {
      console.log('Using local intelligent closing templates:', err);
    }

    // High quality contextual closing generator tailored to Senegalese commerce & Al Amin Ecom guide
    setTimeout(() => {
      const generated = generateLocalClosingResponses(
        clientMessage,
        productName || 'votre modèle',
        price || 'le tarif indiqué',
        tone,
        businessName,
        whatsappNumber,
        locationName
      );
      setGeneratedResponses(generated);
      setIsGenerating(false);
    }, 400);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleOpenWhatsApp = (text: string) => {
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner - Guide Officiel Al Amin Ecom */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 sm:p-8 border border-emerald-800/40 shadow-xl">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 backdrop-blur-md">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-bold tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    Méthode Al Amin Ecom
                  </span>
                  <span className="text-xs text-slate-400">· 50 Situations de Closing</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-1">
                  Assistant & Stratégies de Closing Commercial
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs bg-emerald-950/60 border border-emerald-700/50 rounded-2xl px-3.5 py-2 text-emerald-200">
              <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>8 Ouvrages de référence : Voss, Hormozi, Belfort, Ziglar...</span>
            </div>
          </div>

          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            Convertissez chaque prospect hésitant sur WhatsApp en commande confirmée. Basé sur l'ouvrage de référence <strong>Al Amin Ecom</strong> synthétisant 50 situations de vente réelles et les meilleures tactiques mondiales adaptées au marché sénégalais (Wave, livraison, acompte, Wolof).
          </p>

          {/* Sub Navigation Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              id="tab-closing-generator"
              onClick={() => setActiveSubTab('generator')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'generator'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Générateur Sur-Mesure</span>
            </button>

            <button
              type="button"
              id="tab-closing-broadcast"
              onClick={() => setActiveSubTab('broadcast')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'broadcast'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Liste de Diffusion WhatsApp</span>
            </button>

            <button
              type="button"
              id="tab-closing-directory"
              onClick={() => setActiveSubTab('directory')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'directory'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Répertoire des 50 Situations ({CLOSING_SITUATIONS.length})</span>
            </button>

            <button
              type="button"
              id="tab-closing-principles"
              onClick={() => setActiveSubTab('principles')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'principles'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Les 8 Principes Transversaux</span>
            </button>

            <button
              type="button"
              id="tab-closing-ads"
              onClick={() => setActiveSubTab('ads')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'ads'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-amber-300'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Studio TikTok & Pubs Ads</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 1: GENERATOR */}
      {activeSubTab === 'generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Input Form & Quick Situations */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>Objection ou Message du Prospect</span>
                </h2>
                <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                  WhatsApp / DM
                </span>
              </div>

              {/* Quick Objection Buttons (Linked to the 50 situations) */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Situations fréquentes du guide Al Amin :</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {COMMON_OBJECTIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectQuickObjection(item)}
                      className="text-[11px] font-medium px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 transition-all text-left cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Client message input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                  <span>Collez le message reçu :</span>
                  {clientMessage && (
                    <button
                      type="button"
                      onClick={() => setClientMessage('')}
                      className="text-[11px] text-slate-400 hover:text-slate-600 font-normal cursor-pointer"
                    >
                      Effacer
                    </button>
                  )}
                </label>
                <textarea
                  id="input-client-message"
                  rows={4}
                  value={clientMessage}
                  onChange={(e) => setClientMessage(e.target.value)}
                  placeholder="Ex : « C'est trop cher ! Vous pouvez waagnil ma ? » ou « Je vais réfléchir et je vous reviens »..."
                  className="w-full text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all resize-none leading-relaxed"
                />
              </div>

              {/* Context variables */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-slate-400" />
                    <span>Produit / Service</span>
                  </label>
                  <input
                    type="text"
                    id="input-product-name"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Ex: Robe Bazin, Chaussures..."
                    className="w-full text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <Store className="w-3 h-3 text-slate-400" />
                    <span>Prix de vente</span>
                  </label>
                  <input
                    type="text"
                    id="input-price"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Ex: 15 000 FCFA"
                    className="w-full text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Tone Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Angle stratégique souhaité :
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTone('direct')}
                    className={`p-2 rounded-xl text-xs font-medium border text-left transition-all cursor-pointer ${
                      tone === 'direct'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    🎯 Direct & Valeur (Ziglar/Hormozi)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTone('wolof')}
                    className={`p-2 rounded-xl text-xs font-medium border text-left transition-all cursor-pointer ${
                      tone === 'wolof'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    🇸🇳 Wolof Sniper & Teranga
                  </button>
                  <button
                    type="button"
                    onClick={() => setTone('empathique')}
                    className={`p-2 rounded-xl text-xs font-medium border text-left transition-all cursor-pointer ${
                      tone === 'empathique'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    🧠 Empathie Tactique (Chris Voss)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTone('urgence')}
                    className={`p-2 rounded-xl text-xs font-medium border text-left transition-all cursor-pointer ${
                      tone === 'urgence'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    ⏳ Rareté & Urgence Réelle
                  </button>
                </div>
              </div>

              {/* Generate button */}
              <button
                type="button"
                id="btn-generate-closing"
                disabled={isGenerating || !clientMessage.trim()}
                onClick={handleGenerateClosing}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Application de la méthode Al Amin Ecom...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Générer 3 Réponses de Closing</span>
                  </>
                )}
              </button>
            </div>

            {/* Matched Situation Alert Box */}
            {detectedSituation && (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>Situation Al Amin #{detectedSituation.number} : {detectedSituation.title}</span>
                  </div>
                  <span className="text-[10px] bg-emerald-200 text-emerald-950 font-bold px-2 py-0.5 rounded-md">
                    {detectedSituation.author}
                  </span>
                </div>
                <div className="text-[11px] text-emerald-950 font-medium">
                  Source : <em>{detectedSituation.sourceBook}</em>
                </div>
                <div className="bg-white/80 rounded-xl p-2.5 border border-emerald-200/80 text-[11px] text-amber-900 flex items-start gap-2 mt-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-950">Erreur critique à éviter : </span>
                    <span>{detectedSituation.errorToAvoid}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Generated Responses */}
          <div className="lg:col-span-7 space-y-4">
            {generatedResponses ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>3 Stratégies Recommandées (Prêtes pour WhatsApp) :</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateClosing}
                    className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Régénérer</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {generatedResponses.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 shadow-xs hover:border-emerald-300 transition-all"
                    >
                      {/* Card Header with Author / Strategy */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="space-y-0.5">
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                            {item.title}
                          </h4>
                          {item.sourceBook && (
                            <p className="text-[11px] text-slate-500 font-medium">
                              {item.author} · <em>{item.sourceBook}</em>
                            </p>
                          )}
                        </div>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${item.strategyColor || 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                          {item.strategyBadge}
                        </span>
                      </div>

                      {/* Script Body */}
                      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                        {item.responseText}
                      </div>

                      {/* Psychology Explanation & Error To Avoid */}
                      <div className="space-y-2 text-xs">
                        <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-slate-700 flex items-start gap-2">
                          <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-slate-900">Pourquoi ça convertit : </span>
                            <span>{item.explanation}</span>
                          </div>
                        </div>

                        {item.errorToAvoid && (
                          <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 text-amber-900 text-[11px] flex items-start gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold text-amber-950">Erreur à éviter : </span>
                              <span>{item.errorToAvoid}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <span className="text-[11px] text-slate-500">
                          Recommandé pour : <strong className="text-slate-700">{item.recommendedFor}</strong>
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            id={`btn-copy-closing-${item.id}`}
                            onClick={() => handleCopy(item.responseText, item.id)}
                            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700">Copié !</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-slate-600" />
                                <span>Copier</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            id={`btn-whatsapp-closing-${item.id}`}
                            onClick={() => handleOpenWhatsApp(item.responseText)}
                            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5 text-white" />
                            <span>Envoyer sur WhatsApp</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Empty state placeholder with instructions */
              <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4 shadow-xs">
                <div className="w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                  <Smartphone className="w-8 h-8" />
                </div>
                <div className="max-w-md mx-auto space-y-2">
                  <h3 className="font-bold text-slate-900 text-base">
                    Prêt à fermer vos ventes WhatsApp
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Collez un message client à gauche ou cliquez sur une situation rapide pour obtenir immédiatement 3 stratégies de closing adaptées à la méthode <strong>Al Amin Ecom</strong>.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('directory')}
                    className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                  >
                    <span>Consulter le Répertoire des 50 Situations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 1.5: WHATSAPP BROADCAST LIST */}
      {activeSubTab === 'broadcast' && (
        <WhatsAppBroadcastTab
          currentUser={currentUser}
          profile={profile}
          onNavigateToTab={onNavigateToTab}
        />
      )}

      {/* VIEW 2: DIRECTORY OF 50 SITUATIONS */}
      {activeSubTab === 'directory' && (
        <div className="space-y-6">
          {/* Search & Category Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              {/* Search Bar */}
              <div className="relative w-full sm:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  id="search-situations"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher : prix, Voss, Hormozi, acompte, livraison..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="text-xs text-slate-500 font-medium">
                Affichage de <strong className="text-slate-900">{filteredSituations.length}</strong> sur 50 situations
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {CLOSING_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* List of situations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSituations.map((sit) => {
              const formattedScript = sit.scriptTemplate
                .replace(/{product}/g, productName || 'le produit')
                .replace(/{price}/g, price || 'le tarif indiqué')
                .replace(/{location}/g, locationName)
                .replace(/{businessName}/g, businessName)
                .replace(/{whatsappNumber}/g, whatsappNumber);

              return (
                <div
                  key={sit.id}
                  className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 shadow-xs hover:border-emerald-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-black bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-md">
                            Situation #{sit.number}
                          </span>
                          <span className="text-[11px] text-slate-500 font-semibold">
                            {sit.categoryTitle}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">
                          {sit.title}
                        </h3>
                      </div>
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded-lg shrink-0">
                        {sit.author}
                      </span>
                    </div>

                    {/* Objection box */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 text-xs text-slate-700 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Objection entendue :
                      </div>
                      <div className="font-semibold text-slate-900 italic">
                        « {sit.clientObjection} »
                      </div>
                    </div>

                    {/* Strategy */}
                    <div className="text-xs text-slate-600 leading-relaxed">
                      <strong className="text-slate-900">Stratégie ({sit.sourceBook}) : </strong>
                      <span>{sit.strategy}</span>
                    </div>

                    {/* Script Template */}
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-3.5 text-xs font-mono text-emerald-950 whitespace-pre-wrap leading-relaxed">
                      <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-emerald-700 mb-1">
                        Script prêt à l'emploi :
                      </div>
                      {formattedScript}
                    </div>

                    {/* Error to avoid */}
                    <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-2.5 text-[11px] text-amber-900 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-amber-950">Erreur à éviter : </span>
                        <span>{sit.errorToAvoid}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 mt-2">
                    <button
                      type="button"
                      onClick={() => handleLoadSituationIntoGenerator(sit)}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Personnaliser avec l'IA</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(formattedScript, sit.id)}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                        title="Copier le script"
                      >
                        {copiedId === sit.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenWhatsApp(formattedScript)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <Send className="w-3 h-3 text-white" />
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: THE 8 PRINCIPLES */}
      {activeSubTab === 'principles' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Les 8 Principes Transversaux du Closing (Al Amin Ecom)
                </h2>
                <p className="text-xs text-slate-500">
                  Synthèse des lois universelles de vente extraites des 8 meilleurs livres au monde
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {CLOSING_PRINCIPLES.map((p) => (
                <div
                  key={p.number}
                  className="p-5 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center justify-center">
                      {p.number}
                    </span>
                    <span className="text-[11px] font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                      {p.author} · <em>{p.book}</em>
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">
                    {p.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {p.description}
                  </p>

                  <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-3 text-xs text-emerald-950 font-medium">
                    <strong className="text-emerald-900">En pratique : </strong>
                    <span>{p.actionableTip}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Practical instructions for daily usage */}
            <div className="p-5 rounded-3xl bg-slate-900 text-white space-y-3 mt-4">
              <h4 className="text-xs uppercase font-bold tracking-wider text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Comment appliquer ces principes au quotidien :</span>
              </h4>
              <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside leading-relaxed">
                <li><strong>Repérer immédiatement la situation</strong> : dès qu'un prospect hésite sur WhatsApp, identifiez à laquelle des 50 situations elle correspond.</li>
                <li><strong>Adapter sans réciter mécaniquement</strong> : personnalisez avec le prénom du client, le nom de votre produit et la ville/quartier.</li>
                <li><strong>Surveiller la section "Erreur à éviter"</strong> : c'est souvent dans l'erreur évitée que se joue la différence entre une vente conclue et une vente perdue.</li>
                <li><strong>Répondre en moins de 5 minutes</strong> : la vitesse de réponse reste le multiplicateur n°1 du closing e-commerce au Sénégal.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 5: TIKTOK & PUBS ADS STUDIO */}
      {activeSubTab === 'ads' && (
        <div className="pt-2">
          <ClosingAdsStudioView
            currentUser={currentUser}
            profile={profile}
            onSelectContent={(text) => {
              navigator.clipboard.writeText(text);
            }}
            onOpenWhatsAppSupport={() => {
              window.open('https://wa.me/221776064596', '_blank');
            }}
          />
        </div>
      )}
    </div>
  );
};

// Local generator helper in case of network cut / offline operation
function generateLocalClosingResponses(
  clientMsg: string,
  product: string,
  price: string,
  tone: string,
  businessName: string,
  whatsappNumber: string,
  location: string
): ClosingResponseOption[] {
  const lower = clientMsg.toLowerCase();
  const matched = CLOSING_SITUATIONS.find(s => s.keywords.some(k => lower.includes(k.toLowerCase()))) || CLOSING_SITUATIONS[0];

  const formatted = matched.scriptTemplate
    .replace(/{product}/g, product)
    .replace(/{price}/g, price)
    .replace(/{location}/g, location)
    .replace(/{businessName}/g, businessName)
    .replace(/{whatsappNumber}/g, whatsappNumber);

  return [
    {
      id: `local_res_${Date.now()}_1`,
      title: `Option 1 : ${matched.author} · Stratégie Recommandée`,
      strategyBadge: `${matched.author} · Situation #${matched.number}`,
      strategyColor: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
      sourceBook: matched.sourceBook,
      author: matched.author,
      responseText: `Bonjour ! Merci beaucoup pour votre message. ✨\n\n${formatted}\n\n👉 Nous restons à votre entière disposition au ${whatsappNumber} pour vous livrer dès aujourd'hui !`,
      explanation: matched.strategy,
      errorToAvoid: matched.errorToAvoid,
      recommendedFor: 'Prospects posant cette objection directe'
    },
    {
      id: `local_res_${Date.now()}_2`,
      title: 'Option 2 : Wolof Sniper & Teranga Locale',
      strategyBadge: 'Wolof & Proximité Locale',
      strategyColor: 'bg-amber-500/10 text-amber-700 border border-amber-500/20',
      sourceBook: 'Al Amin Ecom — Commerce Sénégalais',
      author: 'Al Amin Ecom',
      responseText: `Salam aleykoum sama xarit ! Jërëjëf ci sa message. 🙏\n\nLi nga wax wax nga dëgg, mais xam nga ni qualité bi dafa rafet te wóor ci ${businessName}. Ñun daño bëgg ngay am lo xamni dina la neex te yàgg.\n\nBañ la sonnal, dinañu la jox ${product} bi ci ${price} te defal la livraison bu gaaw direct ba fa nga nekk ci ${location}.\n\n📲 Yónnee ñu sa quartier ak adresse ci ${whatsappNumber} ñu préparer sa colis léegi léegi !`,
      explanation: 'Instaure la complicité culturelle en Wolof et désamorce la méfiance par la proximité.',
      errorToAvoid: 'Être froid ou distant dans les échanges informels.',
      recommendedFor: 'Clients locaux sénégalais'
    },
    {
      id: `local_res_${Date.now()}_3`,
      title: 'Option 3 : Alex Hormozi · Garantie & Urgence Réelle',
      strategyBadge: 'Alex Hormozi · $100M Offers',
      strategyColor: 'bg-blue-500/10 text-blue-700 border border-blue-500/20',
      sourceBook: '$100M Offers',
      author: 'Alex Hormozi',
      responseText: `Bonjour ! Pour ${product}, notre engagement chez ${businessName} est simple :\n\n🛡️ Garantie 100% Sérénité : vous vérifiez le produit à l'arrivée chez vous à ${location}. Si ce n'est pas exactement conforme, vous ne payez rien et le livreur repart.\n\n⏳ Les départs des livraisons se font aujourd'hui à 14h. Avec un acompte Wave de 1 000 FCFA au ${whatsappNumber}, votre pièce est bloquée et prioritaire.\n\nOn valide pour quel créneau aujourd'hui ?`,
      explanation: 'Transfère le risque vers le vendeur et utilise une urgence légitime liée au départ des tournées de livraison.',
      errorToAvoid: 'Créer une fausse urgence non vérifiable qui détruit la crédibilité du vendeur.',
      recommendedFor: 'Clients prudents ou ayant peur des arnaques en ligne'
    }
  ];
}
