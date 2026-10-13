import React, { useState } from 'react';
import { Send, Sparkles, MessageCircle, Users, CheckCircle2, AlertCircle, RefreshCw, Layers, ShieldCheck } from 'lucide-react';
import { SECTORS } from '../../data/seedData';
import { safeFetchJson } from '../../utils/safeFetch';

interface AdminBroadcastViewProps {
  onSuccess?: () => void;
}

export const AdminBroadcastView: React.FC<AdminBroadcastViewProps> = ({ onSuccess }) => {
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<'IN_APP' | 'WHATSAPP'>('IN_APP');

  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const TEMPLATES = [
    {
      label: '🕋 Spécial Magal de Touba',
      title: '🕋 Préparez vos ventes pour le Grand Magal de Touba !',
      message: "Chers commerçants, vos nouveaux scripts de vente et visuels dédiés au Magal sont en ligne dans votre espace. C'est le moment d'activer vos statuts WhatsApp et de closer vos commandes !",
      sectorId: 'ALL'
    },
    {
      label: '🐑 Campagne Tabaski',
      title: '🐑 Offres Spéciales Tabaski : Activez vos publications !',
      message: "La Tabaski approche à grands pas. Consultez les arguments de closing Al Amin Ecom sur vos objections de prix et déclenchez des réservations dès aujourd'hui.",
      sectorId: 'ALL'
    },
    {
      label: '💰 Début & Fin de mois (Effet Salaires)',
      title: '💰 Période de paie : Vos clients ont du budget !',
      message: "C'est la fin du mois ! 80% des décisions d'achat se font ces jours-ci. Publiez l'offre phare de votre catalogue avec notre script d'urgence.",
      sectorId: 'ALL'
    },
    {
      label: '👗 Spécial Secteur Mode & Vêtements',
      title: '👗 Collection Nouveautés : Vos scripts sont prêts',
      message: 'Commerçants de la mode à Dakar, découvrez les 3 hooks TikTok à fort impact pour présenter vos tissus, robes et accessoires cette semaine.',
      sectorId: 'sec_mode'
    },
    {
      label: '💄 Spécial Beauté & Cosmétiques',
      title: '💄 Soins & Bien-être : Argumentaire WhatsApp',
      message: "Voici les réponses aux 5 objections les plus fréquentes sur les produits de beauté. Utilisez-les directement dans vos discussions clients.",
      sectorId: 'sec_beaute'
    }
  ];

  const handleApplyTemplate = (tmpl: typeof TEMPLATES[0]) => {
    setTitle(tmpl.title);
    setMessage(tmpl.message);
    if (tmpl.sectorId) setSelectedSector(tmpl.sectorId);
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!title.trim() || !message.trim()) {
      setFeedback({ type: 'error', message: 'Veuillez saisir un titre et un contenu de message.' });
      return;
    }

    setIsLoading(true);
    try {
      let token = '';
      try {
        const adminSessionStr = localStorage.getItem('sunupost_admin_session');
        if (adminSessionStr) {
          const parsed = JSON.parse(adminSessionStr);
          token = parsed?.token || '';
        }
      } catch {}

      const data = await safeFetchJson('/api/admin/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          sectorId: selectedSector,
          title: title.trim(),
          message: message.trim(),
          channel
        })
      });

      if (data.success) {
        setFeedback({
          type: 'success',
          message: `📢 ${data.message}`
        });
        setTitle('');
        setMessage('');
        if (onSuccess) onSuccess();
      } else {
        setFeedback({
          type: 'error',
          message: data.error?.message || (typeof data.error === 'string' ? data.error : 'Erreur lors de la diffusion.')
        });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Erreur réseau lors de la diffusion.' });
    } finally {
      setIsLoading(false);
    }
  };

  const selectedSectorName = selectedSector === 'ALL'
    ? 'Tous les secteurs confondus'
    : (SECTORS.find(s => s.id === selectedSector)?.name || selectedSector);

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`📢 *${title}*\n\n${message}\n\n👉 Connectez-vous sur votre espace SunuPost : https://ais-pre-tdirvjpxz7jg657h5z7twg-532849027564.europe-west2.run.app`)}`;

  return (
    <div className="bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">📢</span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Diffusion Groupée (Broadcast Marchands)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Envoyez une alerte instantanée à tous les commerçants abonnés ou ciblez un secteur d'activité particulier.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200">
            Console Super Admin
          </span>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border border-rose-200 text-rose-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Templates rapides */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          ⚡ Modèles de diffusion prêts à l'emploi (Al Amin Ecom)
        </label>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((tmpl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyTemplate(tmpl)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-900 text-slate-700 transition cursor-pointer"
            >
              {tmpl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Formulaire de diffusion */}
      <form onSubmit={handleSendBroadcast} className="space-y-4 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Cible des commerçants
            </label>
            <select
              value={selectedSector}
              onChange={e => setSelectedSector(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-[#0B3D2E] outline-hidden cursor-pointer"
            >
              <option value="ALL">🌐 Tous les secteurs (Diffusion Générale)</option>
              {SECTORS.map(sec => (
                <option key={sec.id} value={sec.id}>
                  {sec.icon} {sec.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Canal de réception
            </label>
            <select
              value={channel}
              onChange={e => setChannel(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-[#0B3D2E] outline-hidden cursor-pointer"
            >
              <option value="IN_APP">🔔 Notification In-App & Push PWA</option>
              <option value="WHATSAPP">💬 Notification & Lien WhatsApp</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Titre de l'annonce
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Ex: 📢 Nouvelles idées de publications pour la Tabaski disponibles !"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#0B3D2E] outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Message complet
          </label>
          <textarea
            required
            rows={4}
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Rédigez ici le message qui s'affichera directement dans l'espace de vos marchands..."
            className="w-full p-3.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium text-slate-800 focus:ring-2 focus:ring-[#0B3D2E] outline-hidden"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-[#0B3D2E] hover:bg-[#082a20] active:scale-98 text-white font-black text-sm shadow-lg shadow-[#0B3D2E]/20 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
            ) : (
              <Send className="w-4 h-4 text-emerald-400" />
            )}
            <span>Diffuser sur {selectedSectorName}</span>
          </button>

          {title.trim() && message.trim() && (
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ouvrir dans WhatsApp Broadcast</span>
            </a>
          )}
        </div>
      </form>
    </div>
  );
};
