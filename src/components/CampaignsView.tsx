import React from 'react';
import {
  Calendar,
  Sparkles,
  Flame,
  CheckCircle,
  Copy,
  Share2,
  Layers,
  ArrowRight,
  Clock,
  ChevronRight,
  X,
  Send,
  HelpCircle,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  MessageSquare
} from 'lucide-react';
import { ContentCampaign, ContentIdea, BusinessProfile, CampaignMessage } from '../types';
import { CAMPAIGNS, INITIAL_CONTENT_IDEAS } from '../data/seedData';

interface CampaignsViewProps {
  profile: BusinessProfile | null;
  onNavigateToIdeas: () => void;
  onNavigateToSubscription: () => void;
  onAction: (ideaId: string, actionType: string, details?: string) => Promise<void>;
}

export const CampaignsView: React.FC<CampaignsViewProps> = ({
  profile,
  onNavigateToIdeas,
  onNavigateToSubscription,
  onAction
}) => {
  const [selectedCampaignId, setSelectedCampaignId] = React.useState<string>('camp_tabaski_2026');
  const [activeTab, setActiveTab] = React.useState<'overview' | 'messages' | 'posts'>('overview');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const selectedCampaign = CAMPAIGNS.find(c => c.id === selectedCampaignId) || CAMPAIGNS[0];
  const userSectorId = profile?.sectorId || 'sec_mode';
  // STRICT CLOISONNEMENT: Filter ideas strictly belonging to this merchant's sector
  const campaignIdeas = INITIAL_CONTENT_IDEAS.filter(c => 
    c.sectorId === userSectorId && (c.campaignId === selectedCampaignId || !c.campaignId)
  );

  const formatTemplate = (template: string) => {
    if (!template) return '';
    const bName = profile?.businessName || 'Notre Boutique';
    const bPhone = profile?.whatsappNumber || '+221 77 000 00 00';
    const bNeigh = profile?.neighborhood || 'Dakar';
    return template
      .replace(/{businessName}/g, bName)
      .replace(/\[NOM DE LA BOUTIQUE\]/gi, bName)
      .replace(/\[NOM DE VOTRE BOUTIQUE\]/gi, bName)
      .replace(/\[NOM DE VOTRE RESTAURANT\]/gi, bName)
      .replace(/\[NOM DE VOTRE SALON\]/gi, bName)
      .replace(/\[NOM DE VOTRE ATELIER\]/gi, bName)
      .replace(/\[NOM DE VOTRE PÂTISSERIE\]/gi, bName)
      .replace(/\[NOM DE VOTRE PATISSERIE\]/gi, bName)
      .replace(/\[NOM DE VOTRE COMMERCE\]/gi, bName)
      .replace(/\[NOM DE VOTRE GARAGE\]/gi, bName)
      .replace(/\[NOM DE VOTRE AGENCE\]/gi, bName)
      .replace(/{whatsappNumber}/g, bPhone)
      .replace(/{phone}/g, bPhone)
      .replace(/\[VOTRE NUMÉRO\]/gi, bPhone)
      .replace(/\[VOTRE NUMÉRO WHATSAPP\]/gi, bPhone)
      .replace(/\[NUMÉRO DE RÉSERVATION\]/gi, bPhone)
      .replace(/\[INSÉRER NUMÉRO\]/gi, bPhone)
      .replace(/\[INSÉRER VOTRE NUMÉRO\]/gi, bPhone)
      .replace(/{neighborhood}/g, bNeigh)
      .replace(/\[QUARTIER\]/gi, bNeigh)
      .replace(/\[VOTRE QUARTIER\]/gi, bNeigh)
      .replace(/{clientName}/g, 'Cher(e) client(e)');
  };

  const handleCopyText = async (id: string, rawText: string, logTitle: string) => {
    const formatted = formatTemplate(rawText);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      onAction(id, 'COPY_TEXT', `Copié : ${logTitle}`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleShareWhatsApp = (id: string, rawText: string, logTitle: string) => {
    const formatted = formatTemplate(rawText);
    const url = `https://wa.me/?text=${encodeURIComponent(formatted)}`;
    window.open(url, '_blank');
    onAction(id, 'SHARE_WHATSAPP', `Partagé sur WhatsApp : ${logTitle}`);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-amber-600 via-amber-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-amber-950/10">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
            <Calendar className="w-3.5 h-3.5 text-amber-300" />
            <span>Calendrier Stratégique & Opérations Commerciales</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Campagnes : Quand & Comment Lancer Vos Ventes
          </h1>
          <p className="text-sm text-amber-100 leading-relaxed font-normal">
            Apprenez <strong>exactement quand et comment lancer vos campagnes</strong> pour les grands événements du Sénégal (Tabaski, Ramadan, rentrée, salaires de fin de mois) et récupérez des <strong>messages prêts à envoyer</strong> sur WhatsApp.
          </p>
        </div>
      </div>

      {/* Campaigns Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CAMPAIGNS.map(camp => {
          const isSelected = camp.id === selectedCampaignId;
          return (
            <button
              key={camp.id}
              onClick={() => setSelectedCampaignId(camp.id)}
              className={`p-5 rounded-2xl text-left border transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                isSelected
                  ? 'bg-amber-50/90 border-amber-500 ring-2 ring-amber-400/40 shadow-md'
                  : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/50 shadow-xs'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 text-[11px] font-bold text-amber-900 border border-amber-200">
                    {camp.badge}
                  </span>
                  {isSelected && <span className="text-[11px] text-amber-700 font-bold">Sélectionné</span>}
                </div>
                <h3 className="font-bold text-slate-900 text-base leading-snug">{camp.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{camp.description}</p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span className="text-emerald-700 font-bold">{camp.readyMessages?.length || 3} messages prêts</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Campaign Management Workspace */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-8 shadow-sm">
        
        {/* Campaign Header & Switcher Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{selectedCampaign.name}</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
                Stratégie Active
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">{selectedCampaign.description}</p>
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Quand & Comment Lancer</span>
            </button>

            <button
              onClick={() => setActiveTab('messages')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'messages'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Messages Prêts ({selectedCampaign.readyMessages?.length || 3})</span>
            </button>

            <button
              onClick={() => setActiveTab('posts')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'posts'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Idées de Posts ({campaignIdeas.length})</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: QUAND ET COMMENT LANCER (TIMING & STRATEGY) */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* 1. QUAND LANCER LA CAMPAGNE */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-700 font-bold text-base">
                <Clock className="w-5 h-5" />
                <h3>1. Quand Lancer Votre Campagne ? (Timing & Calendrier)</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Date de début recommandée
                  </div>
                  <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                    {selectedCampaign.whenToLaunch}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Meilleures heures de diffusion au Sénégal
                  </div>
                  <p className="text-sm font-semibold text-emerald-800 leading-relaxed">
                    {selectedCampaign.bestPostingHours}
                  </p>
                </div>
              </div>

              {/* Timeline Phases */}
              {selectedCampaign.timelinePhases && (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Chronologie des 3 Phases de Vente
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {selectedCampaign.timelinePhases.map((phase, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-800">{phase.phase}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono font-bold">
                            {phase.period}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{phase.action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. COMMENT LANCER LA CAMPAGNE (STEP-BY-STEP GUIDE) */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-base">
                <Lightbulb className="w-5 h-5" />
                <h3>2. Comment Lancer la Campagne ? (Plan d'Action Pratique)</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedCampaign.howToLaunchGuide?.map(step => (
                  <div
                    key={step.stepNumber}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative hover:border-slate-300 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold flex items-center justify-center text-sm">
                        {step.stepNumber}
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm">{step.title}</h4>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">
                      {step.instructions}
                    </p>

                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                      <span className="font-bold text-amber-800 shrink-0">💡 Conseil Pro :</span>
                      <span>{step.proTip}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Action to Messages */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 border border-amber-400 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1">
                <div className="font-bold text-slate-950 text-sm">Prêt à lancer cette opération ?</div>
                <div className="text-xs text-amber-950 font-medium">
                  Accédez aux messages de diffusion WhatsApp prêts avec le nom de {profile?.businessName || 'votre boutique'}.
                </div>
              </div>
              <button
                onClick={() => setActiveTab('messages')}
                className="px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <span>Voir les messages prêts</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: MESSAGES PRÊTS À ENVOYER / DIFFUSER */}
        {/* ========================================================================= */}
        {activeTab === 'messages' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div className="text-xs text-slate-600 font-medium">
                Ces messages intègrent automatiquement le nom de votre boutique (<strong>{profile?.businessName || 'Votre Boutique'}</strong>) et votre WhatsApp (<strong>{profile?.whatsappNumber || '+221 77 000 00 00'}</strong>).
              </div>
            </div>

            <div className="space-y-4">
              {selectedCampaign.readyMessages?.map(msg => {
                const isCopied = copiedId === msg.id;
                const formattedBody = formatTemplate(msg.textTemplate);
                return (
                  <div
                    key={msg.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 hover:border-slate-300 transition-colors shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
                          {msg.targetChannel}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">{msg.title}</h4>
                      </div>

                      <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg">
                        <Clock className="w-3.5 h-3.5 text-amber-700" />
                        <span>{msg.timing}</span>
                      </div>
                    </div>

                    {/* Text Body */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-sans text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                      {formattedBody}
                    </div>

                    {msg.wolofVariant && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                        <span className="font-bold text-amber-800 mr-2">Version Wolof :</span>
                        {formatTemplate(msg.wolofVariant)}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                      <span className="text-[11px] text-amber-800 font-bold">
                        Action client visée : {msg.ctaType}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopyText(msg.id, msg.textTemplate, msg.title)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                            isCopied
                              ? 'bg-emerald-800 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          {isCopied ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{isCopied ? 'Copié !' : 'Copier le message'}</span>
                        </button>

                        <button
                          onClick={() => handleShareWhatsApp(msg.id, msg.textTemplate, msg.title)}
                          className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Envoyer WhatsApp</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: IDÉES DE POSTS DE CAMPAGNE */}
        {/* ========================================================================= */}
        {activeTab === 'posts' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {campaignIdeas.map(idea => {
              const isCopied = copiedId === idea.id;
              const formattedTitle = formatTemplate(idea.title);
              const formattedBody = formatTemplate(idea.body);
              const formattedCta = formatTemplate(idea.callToAction);
              const fullText = `${formattedBody}\n\n👉 ${formattedCta}\n📱 WhatsApp : ${profile?.whatsappNumber || '+221 77 000 00 00'}\n📍 ${profile?.businessName || ''} (${profile?.neighborhood || 'Dakar'})\n\n${idea.hashtags.join(' ')}`;

              return (
                <div
                  key={idea.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 hover:border-slate-300 transition-colors shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
                      <Flame className="w-3 h-3 text-amber-700" />
                      {idea.objective}
                    </span>
                    <div className="text-xs text-slate-500 font-medium flex items-center gap-2 bg-slate-100 px-2.5 py-1 rounded-lg">
                      <Clock className="w-3.5 h-3.5" />
                      {idea.suggestedDay} ({idea.suggestedTime || 'Matinée'})
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-base">{formattedTitle}</h4>
                    <p className="text-xs sm:text-sm text-slate-800 mt-2 whitespace-pre-line leading-relaxed">
                      {formattedBody}
                    </p>
                  </div>

                  {idea.wolofSnippet && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      <span className="font-bold text-amber-800 mr-2">Wolof :</span>
                      « {formatTemplate(idea.wolofSnippet)} »
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                    <div className="text-xs font-bold text-emerald-700">
                      👉 CTA : {formattedCta}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyText(idea.id, fullText, idea.title)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-800 text-white'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {isCopied ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {isCopied ? 'Copié !' : 'Copier'}
                      </button>
                      <button
                        onClick={() => handleShareWhatsApp(idea.id, fullText, idea.title)}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5 text-emerald-600" />
                        WhatsApp
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};
