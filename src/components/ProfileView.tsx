import React, { useState } from 'react';
import {
  Store,
  MapPin,
  Phone,
  Instagram,
  Facebook,
  Globe,
  Sparkles,
  Save,
  CheckCircle,
  Tag,
  Building,
  CreditCard,
  Zap,
  ArrowRight,
  ShieldCheck,
  Lock,
  LogOut,
  Trash2,
  Bell,
  MessageCircle,
  Clock,
  FileText,
  CalendarDays,
  Calendar,
  FileDown
} from 'lucide-react';
import { BusinessProfile, Sector, Location, User, Subscription } from '../types';
import { SECTORS, LOCATIONS } from '../data/seedData';
import { SubscriptionView } from './SubscriptionView';
import { PasswordInput } from './PasswordInput';
import { CGUModal } from './legal/CGUModal';
import { downloadEditorialCalendarPdf } from '../utils/generateWeeklyPdf';
import { getDefaultScheduleForSector } from '../utils/editorialCalendarDefaults';

interface ProfileViewProps {
  profile: BusinessProfile | null;
  currentUser?: User;
  subscription?: Subscription | null;
  onSaveProfile: (data: Partial<BusinessProfile>) => Promise<void>;
  onRefreshSubscription?: () => Promise<void>;
  onClose?: () => void;
  onOpenEditorialCalendar?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  currentUser,
  subscription,
  onSaveProfile,
  onRefreshSubscription = async () => {},
  onClose,
  onOpenEditorialCalendar
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'offers' | 'security'>('profile');
  const [formData, setFormData] = React.useState<Partial<BusinessProfile>>({
    businessName: profile?.businessName || '',
    sectorId: profile?.sectorId || 'sec_ecommerce',
    locationId: profile?.locationId || 'loc_dakar_parcelles',
    neighborhood: profile?.neighborhood || 'Parcelles Assainies U25',
    description: profile?.description || '',
    targetAudience: profile?.targetAudience || '',
    whatsappNumber: profile?.whatsappNumber || '+221 77 000 00 00',
    instagramHandle: profile?.instagramHandle || '',
    facebookPage: profile?.facebookPage || '',
    preferredLanguage: profile?.preferredLanguage || 'mixte',
    tone: profile?.tone || 'chaleureux',
    keyOffers: profile?.keyOffers || ['Couture sur-mesure', 'Modèles Bazin & Wax', 'Livraison rapide Dakar']
  });

  const [newOffer, setNewOffer] = React.useState('');
  const [savedSuccess, setSavedSuccess] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [showPasswordModal, setShowPasswordModal] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [showCGUModal, setShowCGUModal] = React.useState(false);

  const planName = subscription?.plan?.name || 'Offre Découverte (Gratuit)';
  const isPaid = subscription?.status === 'ACTIVE' && (subscription?.plan?.priceXof || 0) > 0;

  React.useEffect(() => {
    if (profile) {
      setFormData({
        businessName: profile.businessName,
        sectorId: profile.sectorId,
        locationId: profile.locationId,
        neighborhood: profile.neighborhood,
        description: profile.description,
        targetAudience: profile.targetAudience,
        whatsappNumber: profile.whatsappNumber,
        instagramHandle: profile.instagramHandle,
        facebookPage: profile.facebookPage,
        preferredLanguage: profile.preferredLanguage,
        tone: profile.tone,
        keyOffers: profile.keyOffers || []
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSaveProfile(formData);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const addOffer = () => {
    if (!newOffer.trim()) return;
    setFormData(prev => ({
      ...prev,
      keyOffers: [...(prev.keyOffers || []), newOffer.trim()]
    }));
    setNewOffer('');
  };

  const removeOffer = (index: number) => {
    setFormData(prev => ({
      ...prev,
      keyOffers: (prev.keyOffers || []).filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-emerald-800 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
              <Store className="w-3.5 h-3.5 text-amber-300" />
              <span>Espace Activité & Formule</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Mon Profil & Mes Offres
            </h1>
            <p className="text-sm text-emerald-100 max-w-2xl leading-relaxed font-normal">
              Gérez les données de votre commerce pour recevoir des publications ciblées pour votre secteur et votre quartier.
            </p>
          </div>

          {/* Sub-tab switcher inside Profile */}
          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 self-start md:self-auto">
            <button
              id="tab-profile-settings"
              onClick={() => setActiveSubTab('profile')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'profile'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Boutique</span>
            </button>
            <button
              id="tab-profile-offers"
              onClick={() => setActiveSubTab('offers')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'offers'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Ma Formule</span>
              {isPaid && (
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              )}
            </button>
            <button
              id="tab-profile-security"
              onClick={() => setActiveSubTab('security')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'security'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Sécurité</span>
            </button>
          </div>
        </div>
      </div>

      {activeSubTab === 'offers' ? (
        /* Embedded Subscriptions and Pricing View (Page 11 & 12 Spec) */
        <SubscriptionView
          currentUser={currentUser || { id: 'usr_guest', name: 'Entrepreneur', email: '', phone: '', role: 'ENTREPRENEUR', status: 'ACTIVE', createdAt: '' }}
          subscription={subscription || null}
          onRefresh={onRefreshSubscription}
        />
      ) : activeSubTab === 'security' ? (
        /* Security & Account Settings (Page 10 Spec) */
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-1 pb-4 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Sécurité du Compte & Confidentialité</span>
            </h2>
            <p className="text-xs text-slate-500">
              Gérez votre accès et vos paramètres de connexion.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Lock className="w-4 h-4 text-slate-700" />
                <span>Mot de Passe & Authentification</span>
              </div>
              <p className="text-xs text-slate-500">
                Votre compte est protégé par un mot de passe sécurisé et un numéro de téléphone vérifié.
              </p>
              <button
                onClick={() => setShowPasswordModal(true)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold border border-slate-300 transition-colors cursor-pointer"
              >
                Modifier mon mot de passe
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Bell className="w-4 h-4 text-emerald-700" />
                <span>Notifications & Canaux</span>
              </div>
              <p className="text-xs text-slate-500">
                Réception des alertes de publications hebdomadaires sur WhatsApp et par SMS.
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700" /> WhatsApp Actif (+221)
              </span>
            </div>

            {/* CGU & Legal Framework (Post-registration review) */}
            <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-3 sm:col-span-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>Conditions Générales d'Utilisation (CGU) & Présentation</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                  Acceptées & Valides
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Consultez à tout moment les termes du contrat d'utilisation, l'engagement de 7 jours de gratuité, les conditions de paiement direct par Wave et le respect des droits de propriété intellectuelle.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  id="btn-revisit-cgu"
                  onClick={() => setShowCGUModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold border border-slate-300 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Revoir les CGU</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-red-700">Suppression définitive du compte</div>
              <div className="text-[11px] text-slate-400">
                Supprime votre profil commercial, vos idées attribuées et votre historique de retours.
              </div>
            </div>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Supprimer mon compte</span>
            </button>
          </div>
        </div>
      ) : (
        /* Profile Details Form (Page 10 Spec) */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Column */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
            {/* Personal Account Information Card */}
            {currentUser && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    Identité & Compte Enregistré
                  </div>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                    Compte vérifié
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Nom & Prénom</div>
                    <div className="text-slate-900 font-bold mt-0.5">
                      {currentUser.firstName || currentUser.name.split(' ')[0]} {currentUser.lastName || currentUser.name.split(' ').slice(1).join(' ')}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Adresse e-mail</div>
                    <div className="text-slate-900 font-bold mt-0.5 truncate">{currentUser.email}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Téléphone personnel</div>
                    <div className="text-emerald-700 font-bold mt-0.5">{currentUser.phone}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Nom de la boutique</div>
                    <div className="text-slate-900 font-bold mt-0.5">{formData.businessName || 'Non défini'}</div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Nom & Secteur */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Nom commercial de l'activité
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.businessName || ''}
                    onChange={e => setFormData({ ...formData, businessName: e.target.value })}
                    placeholder="Ex: Ndeye Couture Dakar"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Secteur d'activité
                  </label>
                  <select
                    value={formData.sectorId || 'sec_ecommerce'}
                    onChange={e => setFormData({ ...formData, sectorId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  >
                    {SECTORS.map(sec => (
                      <option key={sec.id} value={sec.id}>
                        {sec.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Localité & Quartier */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Zone géographique principale
                  </label>
                  <select
                    value={formData.locationId || 'loc_dakar_parcelles'}
                    onChange={e => setFormData({ ...formData, locationId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  >
                    {LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Quartier / Adresse précise
                  </label>
                  <input
                    type="text"
                    value={formData.neighborhood || ''}
                    onChange={e => setFormData({ ...formData, neighborhood: e.target.value })}
                    placeholder="Ex: Médina Rue 22, Parcelles U25, Fass Paillote"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* Description de l'activité */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Description de votre activité & spécialité
                </label>
                <textarea
                  rows={3}
                  value={formData.description || ''}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Ex: Atelier de couture haut de gamme pour femmes, création de boubous Bazin, prêt-à-porter moderne..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>

              {/* Offres Clés / Produits phares */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Produits phares & offres clés (inclus dans les textes générés)
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(formData.keyOffers || []).map((offer, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-900 text-xs font-semibold border border-emerald-200"
                    >
                      <Tag className="w-3 h-3 text-emerald-700" />
                      <span>{offer}</span>
                      <button
                        type="button"
                        onClick={() => removeOffer(idx)}
                        className="text-emerald-700 hover:text-red-600 ml-1 text-sm font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newOffer}
                    onChange={e => setNewOffer(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addOffer();
                      }
                    }}
                    placeholder="Ajouter une offre (ex: Thiéboudienne le midi, Forfait tresses 10 000 F)"
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={addOffer}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 transition-colors cursor-pointer"
                  >
                    Ajouter
                  </button>
                </div>
              </div>

              {/* Coordonnées & Réseaux */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Numéro WhatsApp Ventes
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-emerald-700 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={formData.whatsappNumber || ''}
                      onChange={e => setFormData({ ...formData, whatsappNumber: e.target.value })}
                      placeholder="+221 77 123 45 67"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Compte Instagram
                  </label>
                  <div className="relative">
                    <Instagram className="w-4 h-4 text-pink-600 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={formData.instagramHandle || ''}
                      onChange={e => setFormData({ ...formData, instagramHandle: e.target.value })}
                      placeholder="@maboutique_sn"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Page Facebook
                  </label>
                  <div className="relative">
                    <Facebook className="w-4 h-4 text-blue-600 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={formData.facebookPage || ''}
                      onChange={e => setFormData({ ...formData, facebookPage: e.target.value })}
                      placeholder="facebook.com/maboutique"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Langue & Ton */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Langue des publications
                  </label>
                  <select
                    value={formData.preferredLanguage || 'mixte'}
                    onChange={e => setFormData({ ...formData, preferredLanguage: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  >
                    <option value="mixte">🇸🇳 Français avec touches de Wolof (Recommandé)</option>
                    <option value="fr">🇫🇷 100% Français soigné</option>
                    <option value="wolof">🇸🇳 100% Wolof authentique</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Ton de communication
                  </label>
                  <select
                    value={formData.tone || 'chaleureux'}
                    onChange={e => setFormData({ ...formData, tone: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  >
                    <option value="chaleureux">🤝 Chaleureux & Proche (« Teranga »)</option>
                    <option value="dynamique">⚡ Dynamique & Vendeur</option>
                    <option value="professionnel">💼 Professionnel & Haut de gamme</option>
                    <option value="promotionnel">🏷️ Promotionnel & Fort impact prix</option>
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                <button
                  id="btn-save-profile"
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Enregistrement en cours...' : 'Enregistrer mon profil'}</span>
                </button>

                {savedSuccess && (
                  <span className="text-xs text-emerald-800 font-bold flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                    <CheckCircle className="w-4 h-4 text-emerald-700" />
                    Profil mis à jour avec succès !
                  </span>
                )}
              </div>
            </form>
          </div>

          {/* Right Sidebar: Plan Overview Card */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Ma Formule
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    isPaid
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                >
                  {isPaid ? 'Abonnement Actif' : 'Formule Gratuite'}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-900">{planName}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {isPaid
                    ? 'Accès illimité aux publications, variantes Wolof, modèles graphiques et assistant closing.'
                    : 'Accès limité à 3 idées de publications par semaine.'}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-700">
                  <span>Idées / semaine</span>
                  <span className="font-bold text-slate-900">{subscription?.plan?.ideasPerWeek || 3}</span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span>Modèles visuels</span>
                  <span className="font-bold text-slate-900">{subscription?.plan?.hasVisuals ? 'Inclus' : 'Non inclus'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span>Packs Événements</span>
                  <span className="font-bold text-slate-900">{subscription?.plan?.hasCampaignPacks ? 'Inclus' : 'Non inclus'}</span>
                </div>
              </div>

              <button
                id="btn-switch-to-offers"
                onClick={() => setActiveSubTab('offers')}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Gérer ma formule & Tarifs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Commercial Editorial Calendar Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-emerald-600" />
                  <span>Calendrier Éditorial</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  {profile?.editorialSchedule ? `${profile.editorialSchedule.activeDaysCount || profile.editorialSchedule.slots.filter(s => s.enabled).length} j / semaine` : 'Rythme standard'}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900">
                  {profile?.editorialSchedule?.frequencyLabel || 'Planning Commercial Sénégal'}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Votre rythme personnalisé de diffusion de contenu sur WhatsApp, Instagram, Facebook et TikTok.
                </p>
              </div>

              {profile?.editorialSchedule?.slots && profile.editorialSchedule.slots.some(s => s.enabled) ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {profile.editorialSchedule.slots.filter(s => s.enabled).map(s => (
                    <span
                      key={s.id}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Clock className="w-3 h-3 text-emerald-600" />
                      <span>{s.dayNameFr} {s.timeSlot}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500">
                  Planning adapté automatiquement aux heures de pointe de votre secteur d'activité.
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  id="btn-edit-editorial-calendar"
                  onClick={() => onOpenEditorialCalendar?.()}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <CalendarDays className="w-3.5 h-3.5 text-amber-400" />
                  <span>Personnaliser</span>
                </button>

                <button
                  type="button"
                  id="btn-download-profile-editorial-pdf"
                  onClick={() => {
                    const activeSched = profile?.editorialSchedule || getDefaultScheduleForSector(profile?.sectorId, profile?.userId, profile?.businessName);
                    downloadEditorialCalendarPdf(activeSched, profile);
                  }}
                  className="py-2.5 px-3.5 rounded-xl border border-slate-300 hover:border-emerald-600 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  title="Télécharger la fiche planning PDF hors-ligne"
                >
                  <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                  <span>PDF Hors-ligne</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-900 text-base">Modifier le mot de passe</h3>
            <div className="space-y-3 text-xs">
              <PasswordInput
                label="Ancien mot de passe"
                placeholder="••••••••"
              />
              <PasswordInput
                label="Nouveau mot de passe"
                placeholder="••••••••"
                helperText="Au moins 6 caractères recommandés"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setSavedSuccess(true);
                  setTimeout(() => setSavedSuccess(false), 3000);
                }}
                className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-red-700 text-base">Supprimer votre compte ?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Cette action est irréversible. Toutes vos données d'activité et vos retours de ventes seront effacés.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  window.location.reload();
                }}
                className="flex-1 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CGU Terms Modal */}
      <CGUModal
        isOpen={showCGUModal}
        onClose={() => setShowCGUModal(false)}
      />
    </div>
  );
};
