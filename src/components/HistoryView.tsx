import React from 'react';
import {
  TrendingUp,
  History as HistoryIcon,
  MessageCircle,
  PhoneCall,
  ShoppingBag,
  Store,
  Calendar,
  Star,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Filter,
  Flame,
  Clock,
  BarChart3,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';
import { ContentAssignment, BusinessProfile, FeedbackResult, ContentIdea } from '../types';
import { FeedbackModal } from './FeedbackModal';

interface HistoryViewProps {
  assignments: ContentAssignment[];
  profile: BusinessProfile | null;
  onNavigateToTab: (tab: string) => void;
  onFeedback: (ideaId: string, data: { result: FeedbackResult; rating: number; comment?: string }) => Promise<void>;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  assignments,
  profile,
  onNavigateToTab,
  onFeedback
}) => {
  const [filterResult, setFilterResult] = React.useState<string>('ALL');
  const [feedbackIdea, setFeedbackIdea] = React.useState<{ id: string; title: string } | null>(null);

  const businessName = profile?.businessName || 'Votre Activité';

  // Filter used or copied assignments
  const usedAssignments = assignments.filter(
    a => a.deliveryStatus === 'USED' || a.deliveryStatus === 'COPIED' || a.feedback
  );

  // Stats calculation
  const totalUsed = assignments.filter(a => a.deliveryStatus === 'USED' || a.feedback).length;
  const withFeedback = assignments.filter(a => a.feedback).length;

  const messagesCount = assignments.filter(a => a.feedback?.result === 'MESSAGE').length;
  const ordersCount = assignments.filter(a => a.feedback?.result === 'ORDER').length;
  const callsCount = assignments.filter(a => a.feedback?.result === 'CALL').length;
  const visitsCount = assignments.filter(a => a.feedback?.result === 'VISIT').length;
  const reservationsCount = assignments.filter(a => a.feedback?.result === 'RESERVATION').length;

  const chartData = [
    { name: 'Commandes', count: ordersCount, fill: '#059669', label: 'Ventes' },
    { name: 'WhatsApp', count: messagesCount, fill: '#0284c7', label: 'Messages' },
    { name: 'Visites', count: visitsCount, fill: '#d97706', label: 'Boutique' },
    { name: 'Appels/Résas', count: callsCount + reservationsCount, fill: '#7c3aed', label: 'Appels' }
  ];

  const getResultBadge = (result?: FeedbackResult) => {
    switch (result) {
      case 'ORDER':
        return { label: 'Commande ferme reçue 🎉', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'MESSAGE':
        return { label: 'Messages WhatsApp générés 💬', color: 'bg-teal-100 text-teal-800 border-teal-300' };
      case 'CALL':
        return { label: 'Appels téléphoniques reçus 📞', color: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'VISIT':
        return { label: 'Visites physiques en boutique 🏪', color: 'bg-purple-100 text-purple-800 border-purple-300' };
      case 'RESERVATION':
        return { label: 'Réservations confirmées 📅', color: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'NO_RESULT':
        return { label: 'Aucune réaction directe', color: 'bg-slate-100 text-slate-700 border-slate-300' };
      default:
        return { label: 'Résultat non encore déclaré', color: 'bg-amber-50 text-amber-800 border-amber-200' };
    }
  };

  const filteredList = usedAssignments.filter(item => {
    if (filterResult === 'ALL') return true;
    if (filterResult === 'PENDING_FEEDBACK') return !item.feedback;
    return item.feedback?.result === filterResult;
  });

  return (
    <div className="space-y-6 pb-20">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-br from-emerald-800 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
              <HistoryIcon className="w-3.5 h-3.5 text-amber-300" />
              <span>Boucle d'Impact & Conversion Commerciale</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Historique des Publications & Ventes
            </h1>
            <p className="text-sm text-emerald-100 max-w-2xl leading-relaxed font-normal">
              Suivez les résultats concrets obtenus par <strong className="text-amber-300 font-bold">{businessName}</strong>. 
              Chaque déclaration permet à notre algorithme et nos rédacteurs d'ajuster les futures idées selon ce qui convertit le mieux dans votre quartier.
            </p>
          </div>

          <button
            onClick={() => onNavigateToTab('ideas')}
            className="self-start md:self-auto px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-950/20 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Voir les idées de la semaine</span>
          </button>
        </div>
      </div>

      {/* 2. High-Contrast KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Commandes Fermes</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-emerald-800 tracking-tight">
            {ordersCount} <span className="text-sm font-bold text-emerald-600">ventes</span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Directement issues des statuts</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Messages WhatsApp</span>
            <span className="p-2 rounded-xl bg-blue-50 text-blue-700">
              <MessageCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">
            {messagesCount} <span className="text-sm font-bold text-slate-400">contacts</span>
          </div>
          <div className="text-[11px] font-semibold text-blue-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Prises d'informations et prix</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Visites Boutique</span>
            <span className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Store className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">
            {visitsCount} <span className="text-sm font-bold text-slate-400">passages</span>
          </div>
          <div className="text-[11px] font-semibold text-amber-800 flex items-center gap-1 pt-1 border-t border-slate-100">
            <Calendar className="w-3.5 h-3.5" />
            <span>Clients venus sur place</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Publications Utilisées</span>
            <span className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-purple-900 tracking-tight">
            {totalUsed} <span className="text-sm font-bold text-purple-600">postées</span>
          </div>
          <div className="text-[11px] font-semibold text-purple-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{withFeedback} résultats déclarés</span>
          </div>
        </div>
      </div>

      {/* 3. Synthesis & Recharts Distribution Chart */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-slate-900 text-amber-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-black text-slate-900 text-base">Répartition des Retombées Commerciales</h2>
              <p className="text-xs text-slate-500">Visualisation des conversions par canal et type de réponse</p>
            </div>
          </div>
          <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200 self-start sm:self-auto">
            {totalUsed} publication{totalUsed > 1 ? 's' : ''} active{totalUsed > 1 ? 's' : ''}
          </span>
        </div>

        {/* Recharts Bar Chart */}
        <div className="w-full h-56 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-700 text-xs space-y-1">
                        <div className="font-bold text-amber-400 border-b border-slate-800 pb-1">{d.name}</div>
                        <div className="text-slate-300">Total déclaré : <strong className="text-emerald-400">{d.count}</strong></div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tip Banner */}
        {withFeedback > 0 ? (
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
            <p className="leading-relaxed">
              <strong>Super dynamique !</strong> Vos publications orientées offre et prix clair génèrent un taux de conversion constant sur WhatsApp. Continuez à poster au moins 3 fois par semaine.
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-amber-700 shrink-0" />
            <p className="leading-relaxed">
              Après avoir posté un texte sur votre statut WhatsApp ou vos réseaux, cliquez sur <strong>« J'ai publié cette idée »</strong> pour noter vos retours et affiner les prochaines recommandations.
            </p>
          </div>
        )}
      </div>

      {/* 4. Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setFilterResult('ALL')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            filterResult === 'ALL'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Tous les historiques ({usedAssignments.length})
        </button>
        <button
          onClick={() => setFilterResult('PENDING_FEEDBACK')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            filterResult === 'PENDING_FEEDBACK'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          En attente de résultat ({usedAssignments.filter(a => !a.feedback).length})
        </button>
        <button
          onClick={() => setFilterResult('ORDER')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            filterResult === 'ORDER'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Commandes ({ordersCount})
        </button>
        <button
          onClick={() => setFilterResult('MESSAGE')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            filterResult === 'MESSAGE'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Messages ({messagesCount})
        </button>
      </div>

      {/* 5. List of Used Publications */}
      {filteredList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">
            📋
          </div>
          <h3 className="font-black text-slate-900 text-base">Aucune publication dans cette catégorie</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Utilisez vos idées de la semaine, copiez les textes et déclarez vos retours pour les voir apparaître ici.
          </p>
          <div className="pt-2">
            <button
              onClick={() => onNavigateToTab('ideas')}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
            >
              Découvrir les idées du pack
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredList.map(item => {
            const idea = item.idea;
            if (!idea) return null;
            const badge = getResultBadge(item.feedback?.result);

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs hover:border-slate-300 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                        {idea.objective}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {idea.suggestedDay} • Canal : Statut WhatsApp / Réseaux
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{idea.title}</h3>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>
                </div>

                {/* Body snippet */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 line-clamp-3 leading-relaxed">
                  {idea.body}
                </div>

                {/* Feedback note if present */}
                {item.feedback ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                        <span>Note d'efficacité :</span>
                        <div className="flex items-center text-amber-400">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= (item.feedback?.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {item.feedback.comment && (
                        <p className="text-slate-600 text-[11px] italic">
                          « {item.feedback.comment} »
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => setFeedbackIdea({ id: idea.id, title: idea.title })}
                      className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 underline self-start sm:self-auto cursor-pointer"
                    >
                      Modifier le retour
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-slate-500">
                      Vous avez copié cette publication. Avez-vous eu des retours ?
                    </span>
                    <button
                      onClick={() => setFeedbackIdea({ id: idea.id, title: idea.title })}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-xs"
                    >
                      Déclarer le résultat
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Feedback Modal for declaring commercial results */}
      {feedbackIdea && (
        <FeedbackModal
          contentIdeaId={feedbackIdea.id}
          contentTitle={feedbackIdea.title}
          onClose={() => setFeedbackIdea(null)}
          onSubmit={async data => {
            await onFeedback(feedbackIdea.id, data);
            setFeedbackIdea(null);
          }}
        />
      )}
    </div>
  );
};
