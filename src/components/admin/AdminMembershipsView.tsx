import React, { useState, useMemo } from 'react';
import {
  Users,
  Store,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  Shield,
  CreditCard,
  MessageSquare,
  ExternalLink,
  Eye,
  X,
  Sparkles,
  ShoppingBag,
  Award,
  Crown,
  Download,
  FileSpreadsheet,
  Zap,
  Check,
  Compass,
  Copy
} from 'lucide-react';
import { User, BusinessProfile, Subscription, Plan } from '../../types';
import { exportToCsv } from '../../utils/exportCsvHelper';
import { formatGmtDate } from '../../utils/timezoneHelper';
import { ExpiringTrialsBatchModal, ExpiringMerchant } from './ExpiringTrialsBatchModal';

export const GEOGRAPHIC_ZONES = [
  { id: 'all', label: 'Toutes les zones géographiques', keywords: [] },
  { id: 'sandaga', label: 'Sandaga / Marché Sandaga', keywords: ['sandaga'] },
  { id: 'maristes', label: 'Maristes / Hann Maristes', keywords: ['mariste', 'hann'] },
  { id: 'almadies', label: 'Almadies / Ngor / Pointe', keywords: ['almadie', 'ngor'] },
  { id: 'plateau', label: 'Plateau / Centre-ville', keywords: ['plateau', 'centre'] },
  { id: 'medina', label: 'Médina / Gueule Tapée', keywords: ['medina', 'médina', 'tapée', 'tapee'] },
  { id: 'castors_hlm', label: 'Castors / HLM / Grand Dakar', keywords: ['castor', 'hlm', 'grand dakar'] },
  { id: 'parcelles_yoff', label: 'Parcelles Assainies / Grand Yoff', keywords: ['parcelle', 'yoff'] },
  { id: 'mermoz_ouakam', label: 'Mermoz / Ouakam / Sacré-Cœur', keywords: ['mermoz', 'ouakam', 'sacré', 'sacre'] },
  { id: 'colobane', label: 'Colobane / Fann', keywords: ['colobane', 'fann'] },
  { id: 'banlieue', label: 'Banlieue (Pikine, Guédiawaye, Rufisque)', keywords: ['pikine', 'guédiawaye', 'guediawaye', 'massar', 'rufisque'] },
  { id: 'thies', label: 'Thiès & Environs', keywords: ['thies', 'thiès'] },
  { id: 'mbour', label: 'Mbour / Saly / Petite Côte', keywords: ['mbour', 'saly'] },
  { id: 'saint_louis', label: 'Saint-Louis (Ndar)', keywords: ['saint-louis', 'ndar'] },
  { id: 'touba', label: 'Touba / Mbacké', keywords: ['touba', 'mbacke', 'mbacké'] },
  { id: 'other', label: 'Autres Régions & Diaspora', keywords: [] }
];

interface ExtendedUser extends User {
  profile?: BusinessProfile;
  subscription?: (Subscription & { plan?: Plan }) | null;
  assignmentsCount?: number;
  usedCount?: number;
}

interface AdminMembershipsViewProps {
  users: ExtendedUser[];
  onAssignPlan: (userId: string, planId: string) => void;
  onToggleStatus: (userId: string, currentStatus: string) => void;
}

export const AdminMembershipsView: React.FC<AdminMembershipsViewProps> = ({
  users,
  onAssignPlan,
  onToggleStatus
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [selectedUserDetail, setSelectedUserDetail] = useState<ExtendedUser | null>(null);
  const [showExpiringModal, setShowExpiringModal] = useState(false);
  const [exportedToast, setExportedToast] = useState(false);
  const [copiedCreds, setCopiedCreds] = useState(false);

  // Helper matching geographic zone
  const matchesZone = (user: ExtendedUser, zoneId: string) => {
    if (zoneId === 'all') return true;
    const targetZone = GEOGRAPHIC_ZONES.find(z => z.id === zoneId);
    if (!targetZone) return true;

    const locString = (
      (user.profile?.neighborhood || '') +
      ' ' +
      (user.profile?.locationId || '') +
      ' ' +
      (user.profile?.businessName || '')
    ).toLowerCase();

    if (zoneId === 'other') {
      // Not matching any of the main defined ones
      const isKnown = GEOGRAPHIC_ZONES.filter(z => z.id !== 'all' && z.id !== 'other')
        .some(z => z.keywords.some(k => locString.includes(k)));
      return !isKnown;
    }

    return targetZone.keywords.some(kw => locString.includes(kw));
  };

  // Filter users
  const filteredUsers = users.filter(user => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      user.name.toLowerCase().includes(term) ||
      (user.email && user.email.toLowerCase().includes(term)) ||
      (user.phone && user.phone.includes(term)) ||
      (user.profile?.businessName && user.profile.businessName.toLowerCase().includes(term)) ||
      (user.profile?.neighborhood && user.profile.neighborhood.toLowerCase().includes(term));

    const planId = user.subscription?.planId || 'plan_decouverte';
    const matchesPlan =
      planFilter === 'all' ||
      (planFilter === 'free' && (planId === 'plan_decouverte' || !planId)) ||
      (planFilter === 'pro' && planId === 'plan_mensuel_pro') ||
      (planFilter === 'vip' && planId === 'plan_annuel_vip');

    const matchesStatus =
      statusFilter === 'all' || user.status === statusFilter;

    const matchesGeographic = matchesZone(user, zoneFilter);

    return matchesSearch && matchesPlan && matchesStatus && matchesGeographic;
  });

  // Calculate quick stats
  const totalCount = users.length;
  const activeCount = users.filter(u => u.status === 'ACTIVE').length;
  const proCount = users.filter(u => u.subscription?.planId === 'plan_mensuel_pro').length;
  const vipCount = users.filter(u => u.subscription?.planId === 'plan_annuel_vip').length;
  const freeCount = users.filter(u => !u.subscription || u.subscription.planId === 'plan_decouverte').length;

  // List of expiring merchants for batch follow-up
  const expiringMerchants: ExpiringMerchant[] = useMemo(() => {
    const list = users.filter(u => {
      if (u.role === 'ADMIN') return false;
      const isPaid = u.subscription?.planId === 'plan_mensuel_pro' || u.subscription?.planId === 'plan_annuel_vip';
      if (isPaid && u.subscription?.status === 'ACTIVE') return false;

      const sub = u.subscription;
      const trialDaysLeft = sub?.trialDaysLeft ?? 0;
      const isTrialExpired = sub?.isTrialExpired ?? false;
      const isFree = !sub || sub.planId === 'plan_decouverte';

      // Trials expiring today (0 or 1 day left) or already expired without payment
      return isFree || trialDaysLeft <= 1 || isTrialExpired;
    });

    return list.map(u => ({
      userId: u.id,
      name: u.name,
      firstName: u.firstName,
      phone: u.profile?.whatsappNumber || u.phone || '',
      wavePhone: u.profile?.whatsappNumber || u.phone || '',
      businessName: u.profile?.businessName || 'Boutique',
      neighborhood: u.profile?.neighborhood || 'Dakar',
      sector: u.profile?.sectorId,
      email: u.email,
      trialDaysLeft: u.subscription?.trialDaysLeft ?? 0,
      isTrialExpired: u.subscription?.isTrialExpired ?? false,
      registeredAt: u.createdAt
    }));
  }, [users]);

  // Export full merchant list to Excel / CSV with UTF-8 BOM
  const handleExportMerchantsCsv = () => {
    const headers = [
      'ID Adhérent',
      'Nom Complet',
      'Prénom',
      'Nom de Famille',
      'Numéro WhatsApp',
      'Numéro Wave / Transfert',
      'Téléphone Contact',
      'Adresse Email',
      'Nom de la Boutique',
      'Secteur d Activité',
      'Zone / Quartier',
      'Ville / Région',
      'Formule Active',
      'Statut Compte',
      'Statut Forfait',
      'Jours d Essai Restants',
      'Publications Utilisées',
      'Date Inscription (GMT)',
      'Rôle'
    ];

    const rows = filteredUsers.map(u => {
      const planId = u.subscription?.planId || 'plan_decouverte';
      const planLabel = planId === 'plan_annuel_vip' ? 'Annuel VIP' : planId === 'plan_mensuel_pro' ? 'Mensuel Pro' : 'Pack Découverte Gratuit';
      const phoneDirect = u.profile?.whatsappNumber || u.phone || '';

      return [
        u.id,
        u.name,
        u.firstName || '',
        u.lastName || '',
        phoneDirect,
        phoneDirect,
        u.phone || '',
        u.email || '',
        u.profile?.businessName || '',
        u.profile?.sectorId || 'Général',
        u.profile?.neighborhood || 'Dakar',
        u.profile?.locationId || 'SN-DK',
        planLabel,
        u.status === 'ACTIVE' ? 'Actif' : 'Suspendu',
        u.subscription?.status || 'TRIAL',
        u.subscription?.trialDaysLeft ?? 0,
        u.usedCount ?? 0,
        formatGmtDate(u.createdAt, { showTime: true }),
        u.role
      ];
    });

    const dateStr = new Date().toISOString().split('T')[0];
    const zoneSuffix = zoneFilter !== 'all' ? `-${zoneFilter}` : '';
    exportToCsv(`sunupost-commercents${zoneSuffix}-${dateStr}`, headers, rows);

    setExportedToast(true);
    setTimeout(() => setExportedToast(false), 3000);
  };

  const openWhatsAppContact = (phone: string, name: string, businessName?: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(
      `Bonjour ${name}${businessName ? ` (${businessName})` : ''}, je suis l'administrateur de SunuPost. Comment se passent vos publications cette semaine ? Avez-vous besoin d'assistance ?`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Toast Export Success */}
      {exportedToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-700 text-white text-xs font-bold flex items-center justify-between shadow-lg animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-300" />
            <span>Fichier Excel / CSV exporté avec succès ({filteredUsers.length} commerçants inclus avec numéros Wave) !</span>
          </div>
          <button
            type="button"
            onClick={() => setExportedToast(false)}
            className="text-emerald-200 hover:text-white underline cursor-pointer"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Header & Metrics */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold mb-2 border border-blue-100">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Gestion des Adhésions & Répertoire des Commerçants</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Profils des Adhérents & Boutiques
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
              Consultez l'ensemble des personnes inscrites, les informations détaillées de leurs boutiques, leurs formules actives, ciblez par zone géographique et exportez vos contacts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Relance groupée Button */}
            <button
              type="button"
              onClick={() => setShowExpiringModal(true)}
              className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer"
              title="Ouvre l'assistant de relance WhatsApp automatique pour tous les essais expirant aujourd'hui"
            >
              <Zap className="w-4 h-4 fill-slate-950 text-slate-950" />
              <span>Relancer essais expirant aujourd'hui ({expiringMerchants.length})</span>
            </button>

            {/* CSV / Excel Export Button */}
            <button
              type="button"
              onClick={handleExportMerchantsCsv}
              className="px-3.5 py-2 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-2 cursor-pointer"
              title="Télécharger la liste Excel / CSV des commerçants et contacts téléphoniques"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
              <span>Export Excel / CSV ({filteredUsers.length})</span>
            </button>

            <span className="text-xs font-black px-3.5 py-2 bg-slate-900 text-white rounded-2xl shadow-xs">
              Total : {totalCount}
            </span>
          </div>
        </div>
      </div>

      {/* 4-Card High Contrast KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Total Inscrits</span>
            <span className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">{totalCount}</div>
          <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{activeCount} comptes actifs ({Math.round((activeCount / (totalCount || 1)) * 100)}%)</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Pack Découverte</span>
            <span className="p-2 rounded-xl bg-slate-100 text-slate-600">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-slate-800 tracking-tight">{freeCount}</div>
          <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 pt-1 border-t border-slate-100">
            <span>Formule gratuite (0 FCFA)</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Abonnés Pro</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-emerald-800 tracking-tight">{proCount}</div>
          <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 pt-1 border-t border-slate-100">
            <Sparkles className="w-3.5 h-3.5" />
            <span>4 900 FCFA / mois ({proCount * 4900} FCFA/m)</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3 hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>Abonnés VIP</span>
            <span className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Crown className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-black text-amber-800 tracking-tight">{vipCount}</div>
          <div className="text-[11px] font-semibold text-amber-800 flex items-center gap-1 pt-1 border-t border-slate-100">
            <Crown className="w-3.5 h-3.5" />
            <span>39 000 FCFA / an ({vipCount * 39000} FCFA/an)</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, boutique, numéro de téléphone, email ou quartier..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Geographic Filter Dropdown */}
            <select
              value={zoneFilter}
              onChange={e => setZoneFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold text-slate-700 focus:outline-none"
            >
              {GEOGRAPHIC_ZONES.map(z => (
                <option key={z.id} value={z.id}>
                  📍 {z.label}
                </option>
              ))}
            </select>

            <select
              value={planFilter}
              onChange={e => setPlanFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold text-slate-700 focus:outline-none"
            >
              <option value="all">Toutes les formules</option>
              <option value="free">Découverte Gratuit (0 F)</option>
              <option value="pro">Mensuel Pro (4 900 F)</option>
              <option value="vip">Annuel VIP (39 000 F)</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold text-slate-700 focus:outline-none"
            >
              <option value="all">Tous les statuts</option>
              <option value="ACTIVE">Actif</option>
              <option value="SUSPENDED">Suspendu</option>
            </select>
          </div>
        </div>

        {/* Quick Geographic Zone Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 mr-1 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-emerald-600" />
            <span>Filtres zones rapides :</span>
          </span>
          {[
            { id: 'all', label: 'Toutes les zones' },
            { id: 'sandaga', label: 'Sandaga' },
            { id: 'maristes', label: 'Maristes' },
            { id: 'almadies', label: 'Almadies' },
            { id: 'plateau', label: 'Plateau' },
            { id: 'castors_hlm', label: 'Castors / HLM' },
            { id: 'thies', label: 'Thiès' },
            { id: 'banlieue', label: 'Banlieue' }
          ].map(chip => {
            const isSelected = zoneFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setZoneFilter(chip.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
          {zoneFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setZoneFilter('all')}
              className="text-[10px] text-rose-600 hover:underline font-bold ml-1 cursor-pointer"
            >
              Réinitialiser zone ✕
            </button>
          )}
        </div>

        {/* Table / Cards of Members */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                <th className="py-3 px-3.5">Profil de l'Adhérent</th>
                <th className="py-3 px-3.5">Boutique & Localisation</th>
                <th className="py-3 px-3.5">Contact WhatsApp</th>
                <th className="py-3 px-3.5">Formule Active</th>
                <th className="py-3 px-3.5">Statut Compte</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Aucun adhérent ne correspond aux critères de recherche.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => {
                  const planId = user.subscription?.planId || 'plan_decouverte';
                  const isVip = planId === 'plan_annuel_vip';
                  const isPro = planId === 'plan_mensuel_pro';
                  const phoneContact = user.profile?.whatsappNumber || user.phone;

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Person Profile */}
                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-800 font-bold flex items-center justify-center shrink-0 border border-slate-200">
                            {user.name[0] || 'U'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{user.name}</span>
                              {user.role === 'ADMIN' && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-black">
                                  ADMIN
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono truncate max-w-[160px]">
                              {user.email}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              Inscrit : {formatGmtDate(user.createdAt, { showTime: true })}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Shop Info */}
                      <td className="py-3.5 px-3.5">
                        <div className="font-bold text-slate-800 flex items-center gap-1.5">
                          <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{user.profile?.businessName || 'Boutique non nommée'}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{user.profile?.neighborhood || 'Dakar'}</span>
                        </div>
                      </td>

                      {/* Contact WhatsApp */}
                      <td className="py-3.5 px-3.5">
                        <div className="font-mono text-slate-800 font-semibold">{phoneContact || 'N/A'}</div>
                        {phoneContact && (
                          <button
                            onClick={() => openWhatsAppContact(phoneContact, user.name, user.profile?.businessName)}
                            className="inline-flex items-center gap-1 text-[10px] text-emerald-700 hover:text-emerald-800 font-bold mt-0.5 cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>WhatsApp direct</span>
                          </button>
                        )}
                      </td>

                      {/* Subscription Plan */}
                      <td className="py-3.5 px-3.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          isVip
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : isPro
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}>
                          {isVip ? <Crown className="w-3 h-3 text-amber-600" /> : isPro ? <Award className="w-3 h-3 text-emerald-600" /> : null}
                          <span>
                            {isVip ? '👑 Annuel VIP' : isPro ? '⭐ Mensuel Pro' : '🌱 Découverte (0 F)'}
                          </span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          user.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          <span>{user.status === 'ACTIVE' ? 'Actif' : 'Suspendu'}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-3.5 text-right space-x-1.5 whitespace-nowrap">
                        {phoneContact && (!isPro && !isVip) && (
                          <a
                            href={`https://wa.me/${phoneContact.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                              `Bonjour ${user.firstName || user.name}, votre période d’essai se termine ce soir, voici le lien officiel Wave pour activer votre abonnement : https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/ (Pack Pro 4 900 FCFA/mois).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[11px] transition cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                            title="Envoyer template WhatsApp : Relance fin d'essai"
                          >
                            <MessageSquare className="w-3 h-3 text-amber-600" />
                            <span className="hidden xl:inline">Relance Wave</span>
                          </a>
                        )}

                        {phoneContact && (
                          <a
                            href={`https://wa.me/${phoneContact.replace(/\D/g, '')}?text=${encodeURIComponent(
                              `Bonjour ${user.name},\nVoici vos identifiants d'accès SunuPost :\n📱 Identifiant (Téléphone) : ${phoneContact}\n🔐 Mot de passe : ${user.initialPassword || '(Votre mot de passe)'}\n🌐 Lien : https://sunupost.sn`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition inline-flex items-center gap-1 shadow-2xs"
                            title="Envoyer les identifiants sur WhatsApp"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span className="hidden sm:inline">Identifiants</span>
                          </a>
                        )}

                        <button
                          onClick={() => setSelectedUserDetail(user)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] transition cursor-pointer inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Fiche</span>
                        </button>

                        <select
                          value={planId}
                          onChange={e => onAssignPlan(user.id, e.target.value)}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold bg-white cursor-pointer"
                        >
                          <option value="plan_decouverte">Découverte (Gratuit)</option>
                          <option value="plan_mensuel_pro">Attribuer Pro (4 900 F)</option>
                          <option value="plan_annuel_vip">Attribuer VIP (39 000 F)</option>
                        </select>

                        <button
                          onClick={() => onToggleStatus(user.id, user.status)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            user.status === 'ACTIVE'
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {user.status === 'ACTIVE' ? 'Suspendre' : 'Activer'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Modal Profile & Shop Inspection */}
      {selectedUserDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  Fiche Adhérent & Boutique
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  {selectedUserDetail.name}
                </h3>
                <p className="text-xs text-slate-500">
                  ID: <span className="font-mono">{selectedUserDetail.id}</span>
                </p>
              </div>

              <button
                onClick={() => setSelectedUserDetail(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Person Profile Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                <span>1. Informations Personnelles</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-slate-400 text-[10px]">Nom complet</div>
                  <div className="font-bold text-slate-900">{selectedUserDetail.name}</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-slate-400 text-[10px]">Email</div>
                  <div className="font-mono text-slate-800 font-semibold">{selectedUserDetail.email}</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-slate-400 text-[10px]">Téléphone / Contact</div>
                  <div className="font-mono text-slate-800 font-semibold">
                    {selectedUserDetail.profile?.whatsappNumber || selectedUserDetail.phone}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-slate-400 text-[10px]">Date d'adhésion</div>
                  <div className="font-semibold text-slate-800 text-xs">
                    {formatGmtDate(selectedUserDetail.createdAt, { showTime: true, dateStyle: 'long' })}
                  </div>
                </div>
              </div>

              {/* Identifiants d'Accès Commerçant (Pour l'administrateur) */}
              <div className="p-3.5 rounded-2xl bg-cyan-50/70 border border-cyan-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-cyan-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cyan-700" />
                    <span>Identifiants d'Accès du Marchand</span>
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                    Accès Plateforme
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 bg-white rounded-xl border border-cyan-100">
                    <div className="text-slate-400 text-[10px]">Identifiant (Téléphone)</div>
                    <div className="font-mono font-bold text-slate-900 truncate">{selectedUserDetail.phone}</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-cyan-100">
                    <div className="text-slate-400 text-[10px]">Email de secours</div>
                    <div className="font-mono text-slate-800 text-[11px] truncate">{selectedUserDetail.email}</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-cyan-100">
                    <div className="text-slate-400 text-[10px]">Mot de passe initial</div>
                    <div className="font-mono font-black text-emerald-700 truncate">
                      {selectedUserDetail.initialPassword || '(Défini lors de l\'inscription)'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const text = `Bonjour ${selectedUserDetail.name},\nVoici vos identifiants pour vous connecter à SunuPost :\n📱 Téléphone : ${selectedUserDetail.phone}\n🔐 Mot de passe : ${selectedUserDetail.initialPassword || '(Votre mot de passe)'}\n🌐 Lien : https://sunupost.sn`;
                      try {
                        navigator.clipboard.writeText(text);
                        setCopiedCreds(true);
                        setTimeout(() => setCopiedCreds(false), 2500);
                      } catch {}
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white border border-cyan-200 hover:bg-cyan-100/50 text-cyan-900 text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    {copiedCreds ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-cyan-700" />}
                    <span>{copiedCreds ? 'Identifiants copiés !' : 'Copier les identifiants'}</span>
                  </button>

                  <a
                    href={`https://wa.me/${(selectedUserDetail.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Bonjour ${selectedUserDetail.name},\n\nBienvenue sur SunuPost ! Voici vos identifiants d'accès pour votre boutique ${selectedUserDetail.profile?.businessName || ''} :\n\n📱 Identifiant (Téléphone) : ${selectedUserDetail.phone}\n🔐 Mot de passe : ${selectedUserDetail.initialPassword || '(Votre mot de passe)'}\n🌐 Accéder à vos idées de vente : https://sunupost.sn\n\nPour toute question, nous restons disponibles !`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition flex items-center gap-1.5 shadow-2xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Envoyer les identifiants sur WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Shop Information Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-emerald-600" />
                <span>2. Informations de la Boutique</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 sm:col-span-2">
                  <div className="text-emerald-800 text-[10px] font-semibold">Nom de la Boutique</div>
                  <div className="font-black text-slate-900 text-sm">
                    {selectedUserDetail.profile?.businessName || 'Non renseigné'}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-slate-400 text-[10px]">Quartier / Localisation</div>
                  <div className="font-bold text-slate-800">
                    {selectedUserDetail.profile?.neighborhood || 'Dakar'}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-slate-400 text-[10px]">Secteur d'Activité</div>
                  <div className="font-bold text-slate-800">
                    {selectedUserDetail.profile?.sectorId || 'Mode & Commerce'}
                  </div>
                </div>

                {selectedUserDetail.profile?.description && (
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 sm:col-span-2">
                    <div className="text-slate-400 text-[10px]">Description de l'activité</div>
                    <div className="text-slate-700">{selectedUserDetail.profile.description}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Section 3: Calendrier Éditorial Commercial */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-emerald-600" />
                  <span>3. Calendrier Éditorial Commercial</span>
                </h4>
                {selectedUserDetail.profile?.editorialSchedule ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {selectedUserDetail.profile.editorialSchedule.frequencyLabel || `${selectedUserDetail.profile.editorialSchedule.activeDaysCount || 0} jours / semaine`}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    Non configuré (Planning standard)
                  </span>
                )}
              </div>

              {selectedUserDetail.profile?.editorialSchedule?.slots && selectedUserDetail.profile.editorialSchedule.slots.length > 0 ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {selectedUserDetail.profile.editorialSchedule.slots.map(slot => (
                      <div
                        key={slot.id}
                        className={`p-2.5 rounded-xl border transition-all ${
                          slot.enabled
                            ? 'bg-white border-emerald-200 shadow-2xs'
                            : 'bg-slate-50/70 border-slate-100 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`font-black text-xs ${slot.enabled ? 'text-slate-900' : 'text-slate-500'}`}>
                            {slot.dayNameFr}
                          </span>
                          <span
                            className={`flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              slot.enabled
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {slot.timeSlot}
                          </span>
                        </div>
                        <div className={`text-[11px] font-medium leading-tight ${slot.enabled ? 'text-slate-700' : 'text-slate-400'}`}>
                          {slot.theme}
                        </div>
                        {slot.peakHourLabel && (
                          <div className="text-[10px] text-slate-400 mt-1">
                            ⏰ {slot.peakHourLabel}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  {selectedUserDetail.profile.editorialSchedule.culturalEventsEnabled && (
                    <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Événements culturels & religieux sénégalais activés (Al Jumaa, Magal, Tabaski, Korité)</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
                  <Calendar className="w-4 h-4 mx-auto mb-1 text-slate-400" />
                  Planning automatique basé sur le secteur d'activité de l'adhérent.
                </div>
              )}
            </div>

            {/* Quick Action Button WhatsApp */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <button
                onClick={() =>
                  openWhatsAppContact(
                    selectedUserDetail.profile?.whatsappNumber || selectedUserDetail.phone,
                    selectedUserDetail.name,
                    selectedUserDetail.profile?.businessName
                  )
                }
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Discuter avec l'Adhérent sur WhatsApp</span>
              </button>

              <button
                onClick={() => setSelectedUserDetail(null)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Relance Groupée des Essais Expirant Aujourd'hui */}
      <ExpiringTrialsBatchModal
        isOpen={showExpiringModal}
        onClose={() => setShowExpiringModal(false)}
        merchants={expiringMerchants}
      />
    </div>
  );
};
