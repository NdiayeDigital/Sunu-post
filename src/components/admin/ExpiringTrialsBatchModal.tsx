import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  Send,
  Copy,
  Check,
  Clock,
  Sparkles,
  AlertTriangle,
  Play,
  RotateCcw,
  ExternalLink,
  Users,
  CheckCircle2,
  FileSpreadsheet,
  PhoneCall
} from 'lucide-react';
import { exportToCsv } from '../../utils/exportCsvHelper';
import { formatGmtDate } from '../../utils/timezoneHelper';

export interface ExpiringMerchant {
  userId: string;
  name: string;
  firstName?: string;
  phone: string;
  wavePhone?: string;
  businessName?: string;
  neighborhood?: string;
  sector?: string;
  email?: string;
  trialDaysLeft?: number;
  isTrialExpired?: boolean;
  registeredAt?: string;
}

interface ExpiringTrialsBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  merchants: ExpiringMerchant[];
}

export const ExpiringTrialsBatchModal: React.FC<ExpiringTrialsBatchModalProps> = ({
  isOpen,
  onClose,
  merchants
}) => {
  const [templateMessage, setTemplateMessage] = useState(
    `Bonjour [Nom], votre période d’essai gratuit SunuPost se termine aujourd'hui ! Pour continuer à recevoir vos idées de vente prêtes à poster et booster vos commandes sur WhatsApp, voici le lien officiel Wave pour renouveler votre accès : https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/ (Pack Pro 4 900 FCFA/mois). Si vous avez des questions ou souhaitez de l'aide, répondez-moi directement ici !`
  );

  const [activeQueueIndex, setActiveQueueIndex] = useState<number>(0);
  const [relancedIds, setRelancedIds] = useState<Set<string>>(new Set());
  const [copiedAllPhones, setCopiedAllPhones] = useState(false);
  const [isAutoOpening, setIsAutoOpening] = useState(false);

  if (!isOpen) return null;

  const total = merchants.length;
  const currentMerchant = merchants[activeQueueIndex];

  const buildMerchantMessage = (merchant: ExpiringMerchant) => {
    const displayName = merchant.firstName || merchant.name.split(' ')[0] || merchant.name;
    const shopName = merchant.businessName || 'votre boutique';
    const zoneName = merchant.neighborhood || 'Dakar';

    return templateMessage
      .replace(/\[Nom\]/gi, displayName)
      .replace(/\[Boutique\]/gi, shopName)
      .replace(/\[Zone\]/gi, zoneName);
  };

  const getCleanPhone = (phoneStr?: string) => {
    if (!phoneStr) return '';
    return phoneStr.replace(/[^0-9]/g, '');
  };

  const handleOpenIndividual = (merchant: ExpiringMerchant, index?: number) => {
    const cleanPhone = getCleanPhone(merchant.wavePhone || merchant.phone);
    if (!cleanPhone) return;

    const text = buildMerchantMessage(merchant);
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');

    setRelancedIds(prev => new Set(prev).add(merchant.userId));

    if (index !== undefined && index + 1 < total) {
      setActiveQueueIndex(index + 1);
    }
  };

  // Launch sequential opener with comfortable delay to avoid popup blockers
  const handleStartSequentialRelance = async () => {
    setIsAutoOpening(true);
    for (let i = 0; i < merchants.length; i++) {
      const m = merchants[i];
      const cleanPhone = getCleanPhone(m.wavePhone || m.phone);
      if (cleanPhone) {
        setActiveQueueIndex(i);
        const text = buildMerchantMessage(m);
        const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
        setRelancedIds(prev => new Set(prev).add(m.userId));
        // Pause 1.5s between tabs so browser doesn't block them
        await new Promise(r => setTimeout(r, 1400));
      }
    }
    setIsAutoOpening(false);
  };

  const handleCopyAllPhoneNumbers = async () => {
    const phones = merchants
      .map(m => getCleanPhone(m.wavePhone || m.phone))
      .filter(Boolean)
      .join(', ');

    if (!phones) return;

    try {
      await navigator.clipboard.writeText(phones);
      setCopiedAllPhones(true);
      setTimeout(() => setCopiedAllPhones(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Nom Complet',
      'Téléphone WhatsApp',
      'Numéro Wave',
      'Boutique',
      'Zone / Quartier',
      'Secteur',
      'Email',
      'Jours Restants',
      'Statut Relance',
      'Date Inscription'
    ];

    const rows = merchants.map(m => [
      m.name,
      m.phone || '',
      m.wavePhone || m.phone || '',
      m.businessName || '',
      m.neighborhood || '',
      m.sector || '',
      m.email || '',
      m.trialDaysLeft ?? 0,
      relancedIds.has(m.userId) ? 'Relancé' : 'En attente',
      formatGmtDate(m.registeredAt, { showTime: true })
    ]);

    const dateStr = new Date().toISOString().split('T')[0];
    exportToCsv(`sunupost-relances-essais-${dateStr}`, headers, rows);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl space-y-5 my-6 text-slate-900 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500 text-slate-950 font-black shrink-0 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                  Relance Groupée d'Essais
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {total} commerçant{total > 1 ? 's' : ''} ciblé{total > 1 ? 's' : ''}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                Relancer tous les essais expirant aujourd'hui
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="space-y-4 overflow-y-auto pr-1 flex-1">
          {total === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-slate-800 text-sm">
                Aucun essai n'expire aujourd'hui !
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Tous vos commerçants ont soit un abonnement actif, soit encore plusieurs jours d'essai devant eux.
              </p>
            </div>
          ) : (
            <>
              {/* Message Template Editor */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-amber-950 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-amber-700" />
                    <span>Message WhatsApp personnalisé (Wave 4 900 FCFA) :</span>
                  </label>
                  <span className="text-[11px] text-amber-800 font-medium">
                    Variables : <code className="font-bold">[Nom]</code>, <code className="font-bold">[Boutique]</code>, <code className="font-bold">[Zone]</code>
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={templateMessage}
                  onChange={e => setTemplateMessage(e.target.value)}
                  className="w-full p-3 rounded-xl border border-amber-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium leading-relaxed"
                />
                {currentMerchant && (
                  <div className="text-[11px] text-amber-900 bg-amber-100/70 p-2.5 rounded-xl border border-amber-200">
                    <span className="font-bold">Aperçu pour {currentMerchant.name} : </span>
                    <span className="italic">{buildMerchantMessage(currentMerchant)}</span>
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleStartSequentialRelance}
                  disabled={isAutoOpening}
                  className="py-2.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  title="Ouvre les liens WhatsApp un par un"
                >
                  <Play className={`w-3.5 h-3.5 ${isAutoOpening ? 'animate-spin' : ''}`} />
                  <span>{isAutoOpening ? 'Ouverture en cours...' : 'Ouvrir successivement les relances'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyAllPhoneNumbers}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                  title="Copie tous les numéros Wave pour envoi de SMS ou ciblage"
                >
                  {copiedAllPhones ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{total} numéros copiés !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-amber-400" />
                      <span>Copier les {total} numéros Wave</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Exporter liste CSV</span>
                </button>
              </div>

              {/* Step Queue Interactive Stepper */}
              {currentMerchant && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-emerald-950 text-white space-y-3 shadow-md">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-amber-400 uppercase tracking-wider text-[10px]">
                      File de relance rapide ({activeQueueIndex + 1} / {total})
                    </span>
                    <span className="text-[11px] text-slate-300 font-medium">
                      {relancedIds.size} / {total} contacté{relancedIds.size > 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/10 p-3 rounded-xl border border-white/10">
                    <div>
                      <div className="font-black text-sm text-white flex items-center gap-2">
                        <span>{currentMerchant.name}</span>
                        {relancedIds.has(currentMerchant.userId) && (
                          <span className="text-[10px] bg-emerald-500 text-slate-950 font-bold px-1.5 py-0.2 rounded-full">
                            Envoyé ✓
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-300 flex items-center gap-2 mt-0.5">
                        <span>🏪 {currentMerchant.businessName || 'Boutique'}</span>
                        <span>•</span>
                        <span>📍 {currentMerchant.neighborhood || 'Dakar'}</span>
                        <span>•</span>
                        <span className="font-mono text-emerald-300 font-bold">
                          📱 {currentMerchant.wavePhone || currentMerchant.phone}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenIndividual(currentMerchant, activeQueueIndex)}
                        className="py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Envoyer WhatsApp & Passer au suivant</span>
                      </button>

                      {activeQueueIndex + 1 < total && (
                        <button
                          type="button"
                          onClick={() => setActiveQueueIndex(prev => prev + 1)}
                          className="py-2 px-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs transition cursor-pointer"
                        >
                          Passer →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Full Merchants List Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 px-1">
                  <span>Liste des commerçants à relancer ({total})</span>
                  <span className="text-[11px] text-slate-500 font-normal">
                    Triés par échéance aujourd'hui
                  </span>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 max-h-56 overflow-y-auto">
                  {merchants.map((m, idx) => {
                    const isRelanced = relancedIds.has(m.userId);
                    const cleanPhone = getCleanPhone(m.wavePhone || m.phone);

                    return (
                      <div
                        key={m.userId}
                        className={`p-3 flex items-center justify-between gap-3 text-xs transition-colors ${
                          idx === activeQueueIndex
                            ? 'bg-amber-50/70'
                            : isRelanced
                            ? 'bg-emerald-50/40 opacity-75'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => setActiveQueueIndex(idx)}
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 cursor-pointer ${
                              isRelanced
                                ? 'bg-emerald-600 text-white'
                                : idx === activeQueueIndex
                                ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-300'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {isRelanced ? '✓' : idx + 1}
                          </button>

                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                              <span>{m.name}</span>
                              <span className="text-[10px] text-slate-500 font-normal">
                                ({m.businessName || 'Boutique'})
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 truncate">
                              <span className="font-mono text-emerald-800 font-bold">{m.wavePhone || m.phone}</span>
                              <span>•</span>
                              <span>{m.neighborhood || 'Dakar'}</span>
                              <span>•</span>
                              <span className="text-amber-800 font-semibold">
                                {m.trialDaysLeft === 0 ? 'Expire ce soir' : 'Dernier jour'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenIndividual(m, idx)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                              isRelanced
                                ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                            }`}
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>{isRelanced ? 'Renvoyer' : 'Relancer Wave'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 font-medium">
            Lien de paiement Wave inclus : <code className="font-mono font-bold text-emerald-700">https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/</code>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
