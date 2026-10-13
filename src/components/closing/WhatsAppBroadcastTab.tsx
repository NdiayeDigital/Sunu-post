import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Send,
  MessageCircle,
  Copy,
  Check,
  Plus,
  Trash2,
  Edit2,
  Filter,
  Search,
  Sparkles,
  Phone,
  HelpCircle,
  AlertCircle,
  CheckCircle2,
  Flame,
  Clock,
  Archive,
  RefreshCw,
  ShoppingBag,
  ExternalLink
} from 'lucide-react';
import { Prospect, ProspectStage, BusinessProfile, User } from '../../types';
import { offlineStorage } from '../../utils/offlineStorage';

interface WhatsAppBroadcastTabProps {
  currentUser: User;
  profile: BusinessProfile | null;
  onNavigateToTab?: (tab: string) => void;
}

// Initial sample prospects for Senegalese merchants to test right away if their CRM is empty
const INITIAL_DEMO_PROSPECTS: Prospect[] = [
  {
    id: 'prsp_1',
    name: 'Awa Diop',
    phone: '+221 77 654 32 10',
    interestProduct: 'Robe Soie & Voile Dakar',
    priceQuoted: '18 000 FCFA',
    stage: 'CHAUD',
    city: 'Dakar (Almadies)',
    notes: 'A demandé le prix hier, très intéressée mais attendait son salaire.',
    createdAt: '2026-10-05T10:00:00Z'
  },
  {
    id: 'prsp_2',
    name: 'Moussa Ndiaye',
    phone: '+221 78 123 45 67',
    interestProduct: 'Bazin Riche Brodé 3 pièces',
    priceQuoted: '45 000 FCFA',
    stage: 'HESITANT',
    city: 'Dakar (Plateau)',
    notes: 'A hésité sur le prix, a demandé si on faisait une remise.',
    createdAt: '2026-10-04T15:30:00Z'
  },
  {
    id: 'prsp_3',
    name: 'Fatou Bintou Sow',
    phone: '+221 76 987 65 43',
    interestProduct: 'Coffret Parfum & Encens Thiouraye',
    priceQuoted: '12 500 FCFA',
    stage: 'RELANCE',
    city: 'Thiès',
    notes: 'Ghosting depuis 48h après envoi du devis Wave.',
    createdAt: '2026-10-03T18:20:00Z'
  },
  {
    id: 'prsp_4',
    name: 'Cheikh Sarr',
    phone: '+221 77 456 78 90',
    interestProduct: 'Sneakers Cuir Blanc VIP',
    priceQuoted: '25 000 FCFA',
    stage: 'TIEDE',
    city: 'Dakar (Maristes)',
    notes: 'Voulait savoir si la livraison est possible le jour-même.',
    createdAt: '2026-10-06T09:15:00Z'
  }
];

const BROADCAST_TEMPLATES = [
  {
    id: 'tmpl_arrivage',
    title: '✨ Nouvel Arrivage & Exclusivité 24h',
    badge: 'Nouveauté VIP',
    description: 'Idéal pour réveiller les prospects chauds avec une opportunité exclusive.',
    defaultText: `Salam aleykoum cher(e) client(e) ! ✨\n\nJ'espère que vous allez très bien. Un nouvel arrivage exclusif vient tout juste d'arriver chez {businessName} !\n\nComme vous m'aviez récemment contacté(e) pour {product}, je tenais à vous partager la disponibilité en avant-première avant publication sur nos réseaux.\n\n👉 Stock très limité pour cette série. Si vous souhaitez réserver votre pièce ou être livré(e) dès aujourd'hui, répondez simplement à ce message.\n\nBonne journée et à tout de suite ! 🙏`
  },
  {
    id: 'tmpl_promo_flash',
    title: '⚡ Offre Flash & Livraison Gratuite',
    badge: 'Urgence & Achat',
    description: 'Parfait pour déclencher les commandes des prospects hésitants aujourd\'hui.',
    defaultText: `Bonjour cher(e) client(e) ! 🌟\n\nPetite surprise spéciale chez {businessName} valable aujourd'hui uniquement :\n\nPour toute commande confirmée avant 17h, nous vous offrons la **livraison gratuite** directement à votre domicile ou bureau (Dakar & Banlieue) ! 🛵💨\n\nC'est l'occasion idéale de recevoir votre commande sans frais supplémentaires.\n\n📲 Répondez "OUI" à ce message pour bloquer votre livraison avec notre livreur !`
  },
  {
    id: 'tmpl_acompte_wave',
    title: '🌊 Réservation Prioritaire par Acompte Wave',
    badge: 'Sécurisation Commande',
    description: 'Pour finaliser les prospects qui ont peur de la rupture de stock.',
    defaultText: `Salam cher(e) client(e) ! 👋\n\nSuite aux nombreuses demandes reçues cette semaine chez {businessName}, nous finalisons actuellement les départs de livraison.\n\nSi vous souhaitez sécuriser votre commande, il vous suffit de verser un simple petit acompte de réservation de 1 000 ou 2 000 FCFA par Wave au {whatsappNumber}.\n\nLe solde sera réglé tranquillement à la réception entre vos mains. 🛡️\n\nFaites-moi signe pour bloquer votre colis dès ce matin !`
  },
  {
    id: 'tmpl_wolof_relation',
    title: '🇸🇳 Wolof Sniper & Relation Client de Proximité',
    badge: 'Wolof & Confiance',
    description: 'Crée une complicité locale forte et augmente le taux de réponse.',
    defaultText: `Salam aleykoum sama xarit ! Jërëjëf ci sa confiance. 🙏\n\nÑu ngi lay nuyu bu baax di la xamal ni amnañu arrivage bu yees te rafet lool ci {businessName}.\n\nDañu la bëggoon jox priorité bi bala stock bi di jeex ! Ndax bëgg nga ma teyeel la sa wàll ñu yónneel la ko tay ?\n\n📲 Yónnee ma sa tontu léegi léegi, ma defal la geste bu baax !`
  }
];

export const WhatsAppBroadcastTab: React.FC<WhatsAppBroadcastTabProps> = ({
  currentUser,
  profile,
  onNavigateToTab
}) => {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [selectedProspectIds, setSelectedProspectIds] = useState<Set<string>>(new Set());
  const [searchFilter, setSearchFilter] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('ALL');

  // Broadcast Message State
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tmpl_arrivage');
  const [broadcastMessage, setBroadcastMessage] = useState<string>('');
  const [copiedBroadcast, setCopiedBroadcast] = useState(false);
  const [copiedPhones, setCopiedPhones] = useState(false);
  const [showHowToModal, setShowHowToModal] = useState(false);

  // New Prospect Modal / Inline Form State
  const [isAddingProspect, setIsAddingProspect] = useState(false);
  const [editingProspectId, setEditingProspectId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formProduct, setFormProduct] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formStage, setFormStage] = useState<ProspectStage>('CHAUD');
  const [formCity, setFormCity] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const businessName = profile?.businessName || 'notre boutique';
  const whatsappNumber = profile?.whatsappNumber || currentUser.phone || '+221 77 000 00 00';

  // Load Prospects from offlineStorage
  useEffect(() => {
    const saved = offlineStorage.getProspects();
    if (saved && saved.length > 0) {
      setProspects(saved);
      // Select CHAUD and HESITANT by default
      const initialIds = new Set(
        saved.filter(p => p.stage === 'CHAUD' || p.stage === 'HESITANT').map(p => p.id)
      );
      setSelectedProspectIds(initialIds);
    } else {
      setProspects([]);
      setSelectedProspectIds(new Set());
    }
  }, []);

  // Update Broadcast Message when template or context changes
  useEffect(() => {
    const tmpl = BROADCAST_TEMPLATES.find(t => t.id === selectedTemplateId) || BROADCAST_TEMPLATES[0];
    const interpolated = tmpl.defaultText
      .replace(/{businessName}/g, businessName)
      .replace(/{whatsappNumber}/g, whatsappNumber)
      .replace(/{product}/g, 'votre article préféré');
    setBroadcastMessage(interpolated);
  }, [selectedTemplateId, businessName, whatsappNumber]);

  // Filtered Prospects
  const filteredProspects = useMemo(() => {
    return prospects.filter(p => {
      const matchesStage = stageFilter === 'ALL' || p.stage === stageFilter;
      const matchesSearch =
        searchFilter.trim() === '' ||
        p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
        p.phone.includes(searchFilter) ||
        (p.interestProduct && p.interestProduct.toLowerCase().includes(searchFilter.toLowerCase())) ||
        (p.city && p.city.toLowerCase().includes(searchFilter.toLowerCase()));
      return matchesStage && matchesSearch;
    });
  }, [prospects, stageFilter, searchFilter]);

  // Selected Prospects List
  const selectedProspects = useMemo(() => {
    return prospects.filter(p => selectedProspectIds.has(p.id));
  }, [prospects, selectedProspectIds]);

  // Handle Prospect Selection
  const toggleSelectProspect = (id: string) => {
    setSelectedProspectIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAllFiltered = () => {
    setSelectedProspectIds(prev => {
      const next = new Set(prev);
      filteredProspects.forEach(p => next.add(p.id));
      return next;
    });
  };

  const deselectAll = () => {
    setSelectedProspectIds(new Set());
  };

  // Add / Edit Prospect Handlers
  const handleOpenAddForm = () => {
    setEditingProspectId(null);
    setFormName('');
    setFormPhone('+221 ');
    setFormProduct('');
    setFormPrice('');
    setFormStage('CHAUD');
    setFormCity('Dakar');
    setFormNotes('');
    setIsAddingProspect(true);
  };

  const handleOpenEditForm = (p: Prospect) => {
    setEditingProspectId(p.id);
    setFormName(p.name);
    setFormPhone(p.phone);
    setFormProduct(p.interestProduct || '');
    setFormPrice(p.priceQuoted || '');
    setFormStage(p.stage);
    setFormCity(p.city || '');
    setFormNotes(p.notes || '');
    setIsAddingProspect(true);
  };

  const handleSaveProspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) return;

    if (editingProspectId) {
      const updatedList = prospects.map(p =>
        p.id === editingProspectId
          ? {
              ...p,
              name: formName.trim(),
              phone: formPhone.trim(),
              interestProduct: formProduct.trim(),
              priceQuoted: formPrice.trim(),
              stage: formStage,
              city: formCity.trim(),
              notes: formNotes.trim()
            }
          : p
      );
      setProspects(updatedList);
      offlineStorage.saveProspects(updatedList);
    } else {
      const newProspect: Prospect = {
        id: `prsp_${Date.now()}`,
        name: formName.trim(),
        phone: formPhone.trim(),
        interestProduct: formProduct.trim(),
        priceQuoted: formPrice.trim(),
        stage: formStage,
        city: formCity.trim(),
        notes: formNotes.trim(),
        createdAt: new Date().toISOString()
      };
      const updatedList = [newProspect, ...prospects];
      setProspects(updatedList);
      offlineStorage.saveProspects(updatedList);
      setSelectedProspectIds(prev => new Set(prev).add(newProspect.id));
    }

    setIsAddingProspect(false);
    setEditingProspectId(null);
  };

  const handleDeleteProspect = (id: string) => {
    const updated = prospects.filter(p => p.id !== id);
    setProspects(updated);
    offlineStorage.saveProspects(updated);
    setSelectedProspectIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  // Copy Broadcast Message
  const handleCopyMessage = () => {
    navigator.clipboard.writeText(broadcastMessage);
    setCopiedBroadcast(true);
    setTimeout(() => setCopiedBroadcast(null as any), 2500);
  };

  // Copy phone numbers list
  const handleCopyPhoneNumbers = () => {
    const numbers = selectedProspects.map(p => `${p.name}: ${p.phone}`).join('\n');
    navigator.clipboard.writeText(numbers);
    setCopiedPhones(true);
    setTimeout(() => setCopiedPhones(false), 2500);
  };

  // Open WhatsApp Web / App directly with message pre-filled
  const handleOpenWhatsAppShare = () => {
    const encoded = encodeURIComponent(broadcastMessage);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Guide Al Amin Ecom */}
      <div className="bg-linear-to-r from-emerald-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-7 border border-emerald-500/30 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full">
                Closing & Relance Massive
              </span>
              <span className="text-xs text-slate-300">· Stratégie Liste de Diffusion WhatsApp</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Liste de Diffusion WhatsApp : Convertissez vos Prospects en Bloc
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Sélectionnez vos prospects hésitants ou chauds, générez un message persuasif pré-formaté selon la méthode{' '}
              <strong>Al Amin Ecom</strong> et créez votre liste de diffusion WhatsApp en quelques clics sans que vos clients ne voient les autres destinataires !
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowHowToModal(true)}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-emerald-300" />
              <span>Comment créer la liste sur WhatsApp ?</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAddForm}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
              <span>Ajouter un Prospect</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Column (Prospects Selection) / Right Column (Pre-formatted Broadcast Message) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Prospect Manager & Selector */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            {/* Header & Stats */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Sélection des Prospects ({selectedProspectIds.size} / {prospects.length} sélectionnés)
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={selectAllFiltered}
                  className="text-emerald-700 hover:text-emerald-800 font-bold hover:underline cursor-pointer"
                >
                  Tout cocher
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={deselectAll}
                  className="text-slate-500 hover:text-slate-700 font-medium hover:underline cursor-pointer"
                >
                  Désélectionner
                </button>
              </div>
            </div>

            {/* Filter Bar: Search + Stages */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={e => setSearchFilter(e.target.value)}
                  placeholder="Filtrer par nom, téléphone, produit ou ville..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
              </div>

              {/* Stage Filter Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { id: 'ALL', label: 'Tous' },
                  { id: 'CHAUD', label: '🔥 Chauds' },
                  { id: 'HESITANT', label: '⏳ Hésitants' },
                  { id: 'RELANCE', label: '👻 Relance / Ghost' },
                  { id: 'TIEDE', label: '🌤️ Tièdes' },
                  { id: 'CLOSÉ', label: '✅ Closés' }
                ].map(chip => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setStageFilter(chip.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      stageFilter === chip.id
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Prospects List */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filteredProspects.length === 0 ? (
                <div className="text-center py-8 text-slate-400 space-y-2">
                  <p className="text-xs">Aucun prospect trouvé dans cette catégorie.</p>
                  <button
                    type="button"
                    onClick={handleOpenAddForm}
                    className="text-xs text-emerald-600 font-bold hover:underline"
                  >
                    + Ajouter un nouveau prospect
                  </button>
                </div>
              ) : (
                filteredProspects.map(p => {
                  const isChecked = selectedProspectIds.has(p.id);
                  const stageBadgeColors: Record<ProspectStage, string> = {
                    CHAUD: 'bg-red-50 text-red-700 border-red-200',
                    TIEDE: 'bg-amber-50 text-amber-700 border-amber-200',
                    HESITANT: 'bg-orange-50 text-orange-700 border-orange-200',
                    RELANCE: 'bg-purple-50 text-purple-700 border-purple-200',
                    CLOSÉ: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    ARCHIVE: 'bg-slate-100 text-slate-600 border-slate-200'
                  };

                  return (
                    <div
                      key={p.id}
                      onClick={() => toggleSelectProspect(p.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isChecked
                          ? 'bg-emerald-50/60 border-emerald-400 shadow-xs ring-1 ring-emerald-300'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}} // handled by parent div
                          className="mt-1 w-4 h-4 text-emerald-600 rounded-sm border-slate-300 focus:ring-emerald-500 cursor-pointer"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900">{p.name}</span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                stageBadgeColors[p.stage] || 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {p.stage}
                            </span>
                            {p.city && (
                              <span className="text-[10px] text-slate-400 font-medium">· {p.city}</span>
                            )}
                          </div>
                          <div className="text-xs text-slate-600 font-mono flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <span>{p.phone}</span>
                          </div>
                          {p.interestProduct && (
                            <div className="text-[11px] text-slate-500">
                              Interêt : <strong className="text-slate-700">{p.interestProduct}</strong>
                              {p.priceQuoted ? ` (${p.priceQuoted})` : ''}
                            </div>
                          )}
                          {p.notes && (
                            <p className="text-[11px] text-slate-400 italic">« {p.notes} »</p>
                          )}
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={e => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenEditForm(p)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                          title="Modifier"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProspect(p.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Pre-formatted Broadcast Message & WhatsApp Diffusion Guide */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Message Pré-formaté pour Liste de Diffusion
                </h3>
              </div>
              <span className="text-[11px] bg-emerald-50 text-emerald-800 font-bold px-2.5 py-1 rounded-full border border-emerald-200">
                {selectedProspectIds.size} destinataire(s)
              </span>
            </div>

            {/* Template Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Choisir un modèle stratégique Al Amin Ecom :
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BROADCAST_TEMPLATES.map(tmpl => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tmpl.id)}
                    className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                      selectedTemplateId === tmpl.id
                        ? 'bg-emerald-50/70 border-emerald-400 ring-1 ring-emerald-300'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">{tmpl.title}</div>
                    <div className="text-[10px] text-slate-500 mt-1 line-clamp-1">{tmpl.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Editable Broadcast Message */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800">
                  Message final à diffuser :
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const tmpl = BROADCAST_TEMPLATES.find(t => t.id === selectedTemplateId);
                    if (tmpl) {
                      setBroadcastMessage(
                        tmpl.defaultText
                          .replace(/{businessName}/g, businessName)
                          .replace(/{whatsappNumber}/g, whatsappNumber)
                          .replace(/{product}/g, 'votre article préféré')
                      );
                    }
                  }}
                  className="text-[11px] text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer"
                >
                  Réinitialiser le texte
                </button>
              </div>
              <textarea
                rows={9}
                value={broadcastMessage}
                onChange={e => setBroadcastMessage(e.target.value)}
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white font-sans leading-relaxed"
              />
              <p className="text-[11px] text-slate-500">
                💡 <strong>Astuce Al Amin Ecom :</strong> Dans une liste de diffusion WhatsApp, chaque prospect reçoit le message en discussion privée individuelle, sans voir les autres numéros.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {copiedBroadcast ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-300">Message copié dans le presse-papier !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>1. Copier le message pré-formaté</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyPhoneNumbers}
                  disabled={selectedProspects.length === 0}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Copier la liste des numéros sélectionnés"
                >
                  {copiedPhones ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Numéros copiés !</span>
                    </>
                  ) : (
                    <>
                      <Phone className="w-3.5 h-3.5 text-slate-600" />
                      <span>Copier les {selectedProspects.length} numéros</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleOpenWhatsAppShare}
                className="w-full px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-600/20"
              >
                <Send className="w-4 h-4" />
                <span>2. Ouvrir WhatsApp pour diffuser aux {selectedProspects.length} prospects</span>
              </button>
            </div>
          </div>

          {/* Quick Guide Step-by-Step Box */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-5 space-y-3">
            <h4 className="text-xs uppercase font-extrabold text-emerald-900 tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Comment créer la Liste de Diffusion sur WhatsApp en 30 secondes :</span>
            </h4>
            <ol className="text-xs text-slate-700 space-y-2 list-decimal list-inside leading-relaxed">
              <li>Ouvrez WhatsApp sur votre téléphone et appuyez sur les <strong>3 points en haut à droite</strong> (Android) ou <strong>Listes de diffusion</strong> (iPhone).</li>
              <li>Sélectionnez <strong>Nouvelle diffusion</strong> et cochez les contacts de votre sélection ci-contre.</li>
              <li>Collez le message pré-formaté généré par SunuPost et appuyez sur <strong>Envoyer</strong>.</li>
            </ol>
            <div className="text-[11px] text-emerald-800 bg-white/70 p-2.5 rounded-xl border border-emerald-200">
              ⚡ <strong>Résultat :</strong> Chacun de vos {selectedProspects.length} prospects reçoit le message comme un échange 100% personnel, ce qui génère en moyenne 4x plus de réponses qu'un groupe public !
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Prospect Modal */}
      {isAddingProspect && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600" />
                <span>{editingProspectId ? 'Modifier le Prospect' : 'Ajouter un Prospect pour Closing'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingProspect(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProspect} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Nom du Prospect *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="Ex: Awa Diop"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Numéro WhatsApp (+221) *</label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    placeholder="+221 77 000 00 00"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Produit convoité</label>
                  <input
                    type="text"
                    value={formProduct}
                    onChange={e => setFormProduct(e.target.value)}
                    placeholder="Ex: Robe Soie Dakar"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Prix proposé / Devis</label>
                  <input
                    type="text"
                    value={formPrice}
                    onChange={e => setFormPrice(e.target.value)}
                    placeholder="Ex: 18 000 FCFA"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Statut / Étape du prospect</label>
                  <select
                    value={formStage}
                    onChange={e => setFormStage(e.target.value as ProspectStage)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="CHAUD">🔥 Chaud (Prêt à acheter)</option>
                    <option value="HESITANT">⏳ Hésitant (Négocie le prix)</option>
                    <option value="RELANCE">👻 Relance / Ghosting</option>
                    <option value="TIEDE">🌤️ Tiède (Curieux)</option>
                    <option value="CLOSÉ">✅ Closé (Commande passée)</option>
                    <option value="ARCHIVE">📁 Archivé</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Quartier / Ville</label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={e => setFormCity(e.target.value)}
                    placeholder="Ex: Dakar (Almadies)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Notes / Objections rencontrées</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  placeholder="Ex: Hésitait sur le délai de livraison Wave..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingProspect(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-xs"
                >
                  {editingProspectId ? 'Enregistrer les modifications' : 'Ajouter le Prospect'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tutorial How-To Modal */}
      {showHowToModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <span>Guide : Créer une Liste de Diffusion WhatsApp</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowHowToModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-950">
                <strong>Pourquoi utiliser une liste de diffusion plutôt qu'un groupe ?</strong>
                <p className="mt-1">
                  Dans un groupe WhatsApp, tout le monde voit les numéros des autres. Avec une <strong>Liste de Diffusion</strong>, chaque contact reçoit votre message en tête-à-tête comme un message privé. Confidentialité totale !
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900">Sur Android :</h4>
                <ol className="list-decimal list-inside space-y-1 pl-1">
                  <li>Ouvrez WhatsApp &gt; onglet <strong>Discussions</strong>.</li>
                  <li>Touchez les <strong>3 petits points verticaux</strong> en haut à droite.</li>
                  <li>Sélectionnez <strong>Nouvelle diffusion</strong>.</li>
                  <li>Cochez les prospects de votre liste, puis validez avec la coche verte.</li>
                  <li>Collez le texte pré-formaté SunuPost et envoyez !</li>
                </ol>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900">Sur iPhone :</h4>
                <ol className="list-decimal list-inside space-y-1 pl-1">
                  <li>Ouvrez WhatsApp &gt; onglet <strong>Discussions</strong>.</li>
                  <li>Touchez <strong>Listes de diffusion</strong> en haut de l'écran.</li>
                  <li>Appuyez sur <strong>Nouvelle liste</strong> en bas.</li>
                  <li>Sélectionnez vos prospects puis appuyez sur <strong>Créer</strong>.</li>
                  <li>Collez le message SunuPost et envoyez !</li>
                </ol>
              </div>

              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-950">
                <strong>Condition WhatsApp importante :</strong> Pour recevoir vos messages de diffusion, vos prospects doivent avoir enregistré votre numéro WhatsApp dans leurs contacts.
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHowToModal(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                J'ai compris
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
