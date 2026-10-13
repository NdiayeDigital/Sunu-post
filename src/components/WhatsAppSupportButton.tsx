import React, { useState } from 'react';
import { MessageCircle, X, Send, HelpCircle, PhoneCall, Sparkles, CheckCircle2 } from 'lucide-react';
import { BusinessProfile } from '../types';

interface WhatsAppSupportButtonProps {
  profile?: BusinessProfile | null;
  businessName?: string;
  supportNumber?: string;
}

export const WhatsAppSupportButton: React.FC<WhatsAppSupportButtonProps> = ({
  profile,
  businessName: customBusinessName,
  supportNumber = '+221776064596' // SunuPost Official Support
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>('aide_generale');
  const [customMsg, setCustomMsg] = useState('');

  const businessName = customBusinessName || profile?.businessName || 'Commerçant Sénégal';

  const topics = [
    {
      id: 'aide_generale',
      label: 'Besoin d’aide générale',
      icon: '💬',
      text: `Bonjour l'équipe SunuPost ! Je suis ${businessName}. J'aurais besoin d'un coup de main pour optimiser mes publications.`
    },
    {
      id: 'visuel_9_16',
      label: 'Création Visuel & Statut 9:16',
      icon: '🎨',
      text: `Bonjour SunuPost ! J'aimerais des conseils pour générer un visuel Story 9:16 avec ma photo de produit pour ${businessName}.`
    },
    {
      id: 'paiement_abonnement',
      label: 'Paiement Wave direct',
      icon: '💳',
      text: `Bonjour SunuPost, je souhaite valider ou renouveler mon abonnement Wave pour ${businessName}.`
    },
    {
      id: 'catalogue_produit',
      label: 'Catalogue & Photos Produits',
      icon: '📦',
      text: `Bonjour SunuPost, j'aimerais savoir comment importer mes photos de catalogue pour ${businessName}.`
    }
  ];

  const handleSend = () => {
    const topicObj = topics.find(t => t.id === selectedTopic);
    const textToSend = customMsg.trim() ? customMsg.trim() : (topicObj ? topicObj.text : `Bonjour SunuPost, je suis ${businessName}.`);
    const cleanNumber = supportNumber.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(textToSend)}`;
    window.open(url, '_blank');
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-20 sm:bottom-6 right-3 sm:right-6 z-40 flex flex-col items-end">
        <button
          id="btn-floating-whatsapp-support"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Support direct WhatsApp"
          className="group relative flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 hover:shadow-emerald-600/40 transition-all duration-200 cursor-pointer border border-emerald-400/40"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-200"></span>
          </span>
          <MessageCircle className="w-5 h-5 text-white" />
          <span className="text-xs font-bold tracking-tight pr-0.5 hidden md:inline-block">
            Support WhatsApp
          </span>
        </button>
      </div>

      {/* Support Pop-up Card */}
      {isOpen && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-20 sm:right-6 z-50 flex items-end sm:items-center justify-center p-3 sm:p-0 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="p-4 bg-linear-to-r from-emerald-800 to-teal-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                  <MessageCircle className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Concierge SunuPost (+221 77 606 45 96)</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 font-semibold">
                      En ligne
                    </span>
                  </h4>
                  <p className="text-[10px] text-emerald-100">
                    Réponse humaine rapide sur WhatsApp (<span className="text-emerald-300">~10 min</span>)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-4 space-y-3 bg-slate-50/50">
              <div className="text-[11px] font-bold text-slate-700">
                Comment pouvons-nous vous aider ?
              </div>

              {/* Topic Selectors */}
              <div className="space-y-1.5">
                {topics.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setSelectedTopic(t.id);
                      setCustomMsg(t.text);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left text-xs transition border cursor-pointer ${
                      selectedTopic === t.id
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-base shrink-0">{t.icon}</span>
                    <span className="truncate flex-1">{t.label}</span>
                    {selectedTopic === t.id && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {/* Message Box */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                  Message pré-rempli (personnalisable) :
                </label>
                <textarea
                  value={customMsg || (topics.find(t => t.id === selectedTopic)?.text || '')}
                  onChange={e => setCustomMsg(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden text-slate-800"
                />
              </div>

              {/* Send CTA Button */}
              <button
                onClick={handleSend}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-700/20 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Ouvrir dans WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
