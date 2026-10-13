import React, { useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  Copy,
  CheckCircle2,
  Share2,
  Wand2,
  Layers,
  MapPin,
  Building2,
  Clock,
  Send,
  Camera
} from 'lucide-react';
import { ContentIdea } from '../../types';
import { SECTORS, LOCATIONS } from '../../data/seedData';
import { safeFetchJson } from '../../utils/safeFetch';

interface AdminAiStudioViewProps {
  onGenerateSuccess?: (ideas: ContentIdea[]) => void;
  onIdeaCreated?: () => void;
}

export const AdminAiStudioView: React.FC<AdminAiStudioViewProps> = ({
  onGenerateSuccess,
  onIdeaCreated
}) => {
  const [aiSector, setAiSector] = useState<string>('sec_resto');
  const [aiLocation, setAiLocation] = useState<string>('loc_dakar_centre');
  const [aiBusinessName, setAiBusinessName] = useState<string>('Le Régal de Dakar');
  const [aiOfferDetails, setAiOfferDetails] = useState<string>(
    'Tiep bou dien rouge Penda Mbaye, Thiéboudienne Pith, jus de Bissap maison frais'
  );
  const [aiTargetOccasion, setAiTargetOccasion] = useState<string>("Déjeuner d'entreprise du vendredi");
  const [aiTone, setAiTone] = useState<string>('Chaleureux, gourmand et direct');
  const [aiLanguage, setAiLanguage] = useState<'mixte' | 'fr' | 'wolof'>('mixte');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [generatedAiIdeas, setGeneratedAiIdeas] = useState<ContentIdea[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleGenerateAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingAi(true);
    try {
      const data = await safeFetchJson('/api/ai/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectorId: aiSector,
          locationId: aiLocation,
          businessName: aiBusinessName,
          offerDetails: aiOfferDetails,
          targetOccasion: aiTargetOccasion,
          tone: aiTone,
          language: aiLanguage
        })
      });
      if (data.success && data.data) {
        setGeneratedAiIdeas(data.data);
        if (onGenerateSuccess) onGenerateSuccess(data.data);
      }
    } catch (err) {
      console.error('Error generating AI ideas:', err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleCopy = (idea: ContentIdea, idStr: string) => {
    navigator.clipboard.writeText(`${idea.title}\n\n${idea.body}\n\n${idea.hashtags.join(' ')}`);
    setCopiedId(idStr);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Studio d'Intelligence Artificielle • Modèle Gemini</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Générateur Automatique de Publications Commerciales
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Produisez instantanément des séries de publications hyper-ciblées au contexte culturel sénégalais (expressions wolof, formats 9:16 pour statuts WhatsApp et angles de vente percutants).
            </p>
          </div>
        </div>
      </div>

      {/* Main Studio 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <span className="p-2 rounded-xl bg-amber-100 text-amber-800">
              <Wand2 className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Paramètres de Génération</h3>
              <p className="text-[11px] text-slate-500">Personnalisez le profil et le secteur cible</p>
            </div>
          </div>

          <form onSubmit={handleGenerateAi} className="space-y-3.5 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Nom de la Boutique / Commerçant</label>
              <input
                type="text"
                value={aiBusinessName}
                onChange={e => setAiBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Secteur d'Activité</label>
                <select
                  value={aiSector}
                  onChange={e => setAiSector(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  {SECTORS.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Ville / Quartier</label>
                <select
                  value={aiLocation}
                  onChange={e => setAiLocation(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  {LOCATIONS.map(l => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.region})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Offres, Produits Clés ou Menu du Jour</label>
              <textarea
                value={aiOfferDetails}
                onChange={e => setAiOfferDetails(e.target.value)}
                rows={3}
                placeholder="ex: Robes de soirée bazin riche, livraison express à Dakar..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-normal text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 leading-relaxed"
                required
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Occasion Commerciale Visée</label>
              <input
                type="text"
                value={aiTargetOccasion}
                onChange={e => setAiTargetOccasion(e.target.value)}
                placeholder="ex: Vendredi chic, Tabaski, Korité, Fin de mois..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Langue & Touche Culturelle</label>
              <select
                value={aiLanguage}
                onChange={e => setAiLanguage(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="mixte">Français avec accroches en Wolof (Idéal Statut WhatsApp)</option>
                <option value="fr">100% Français Standard</option>
                <option value="wolof">100% Wolof (Authentique & Populaire)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isGeneratingAi}
              className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              {isGeneratingAi ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Génération par IA en cours...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>Générer le Pack Éditorial (3 Idées)</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Output Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Layers className="w-4 h-4 text-slate-600" />
              <span>Idées Produites ({generatedAiIdeas.length})</span>
            </h3>
            {generatedAiIdeas.length > 0 && (
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                ✅ Injectées dans la base de données
              </span>
            )}
          </div>

          {generatedAiIdeas.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-3xl p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-800 text-sm">Prêt pour la génération</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Configurez la boutique et le secteur sur la gauche, puis cliquez sur "Générer" pour créer des modèles d'idées prêts à être distribués aux commerçants.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {generatedAiIdeas.map((idea, index) => (
                <div
                  key={idea.id || index}
                  className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold text-[10px]">
                        <span>Option {index + 1}</span>
                        <span>•</span>
                        <span>{idea.objective}</span>
                      </div>
                      <h4 className="font-black text-slate-900 text-sm sm:text-base">
                        {idea.title}
                      </h4>
                    </div>

                    <button
                      onClick={() => handleCopy(idea, `idea_${index}`)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                        copiedId === `idea_${index}`
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {copiedId === `idea_${index}` ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copier</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-800 whitespace-pre-line leading-relaxed font-normal">
                    {idea.body}
                  </div>

                  {idea.detailedVisualPrompt && (
                    <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-1">
                      <div className="text-[10px] font-bold text-blue-900 flex items-center gap-1">
                        <Camera className="w-3 h-3 text-blue-700" />
                        <span>Prompt Visuel Format 9:16 (Canva / Photo) :</span>
                      </div>
                      <div className="text-[11px] font-mono text-blue-950">
                        {idea.detailedVisualPrompt}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {idea.hashtags.map((tag, tagIdx) => (
                      <span
                        key={tagIdx}
                        className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
