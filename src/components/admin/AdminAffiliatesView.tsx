import React, { useState, useEffect } from 'react';
import { Users, Plus, Award, DollarSign, CheckCircle2, AlertCircle, RefreshCw, Phone, Copy, Check } from 'lucide-react';
import { safeFetchJson } from '../../utils/safeFetch';

interface AffiliatePartnerData {
  id: string;
  code: string;
  name: string;
  phone: string;
  commissionPercent: number;
  recruitedCount: number;
  activeSubscribersCount: number;
  totalRevenueXof: number;
  commissionXof: number;
  createdAt: string;
  notes?: string;
}

export const AdminAffiliatesView: React.FC = () => {
  const [affiliates, setAffiliates] = useState<AffiliatePartnerData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Form State
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newCode, setNewCode] = useState<string>('');
  const [newName, setNewName] = useState<string>('');
  const [newPhone, setNewPhone] = useState<string>('');
  const [newCommission, setNewCommission] = useState<number>(15);
  const [newNotes, setNewNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const loadAffiliates = async () => {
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

      const data = await safeFetchJson('/api/admin/affiliates', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (data.success && Array.isArray(data.data)) {
        setAffiliates(data.data);
      }
    } catch (err) {
      console.error('Error loading affiliates:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAffiliates();
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCreateAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim()) return;

    setIsSubmitting(true);
    setActionFeedback(null);
    try {
      let token = '';
      try {
        const adminSessionStr = localStorage.getItem('sunupost_admin_session');
        if (adminSessionStr) {
          const parsed = JSON.parse(adminSessionStr);
          token = parsed?.token || '';
        }
      } catch {}

      const data = await safeFetchJson('/api/admin/affiliates/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          code: newCode.trim().toUpperCase(),
          name: newName.trim(),
          phone: newPhone.trim(),
          commissionPercent: newCommission,
          notes: newNotes.trim()
        })
      });

      if (data.success) {
        setActionFeedback('Partenaire commercial ajouté avec succès !');
        setShowAddModal(false);
        setNewCode('');
        setNewName('');
        setNewPhone('');
        setNewNotes('');
        await loadAffiliates();
        setTimeout(() => setActionFeedback(null), 4000);
      } else {
        setActionFeedback(data.error?.message || (typeof data.error === 'string' ? data.error : 'Erreur lors de la création.'));
      }
    } catch {
      setActionFeedback('Erreur réseau lors de la création.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalRecruits = affiliates.reduce((sum, a) => sum + (a.recruitedCount || 0), 0);
  const totalRevenue = affiliates.reduce((sum, a) => sum + (a.totalRevenueXof || 0), 0);
  const totalCommissions = affiliates.reduce((sum, a) => sum + (a.commissionXof || 0), 0);

  return (
    <div className="bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Affiliation & Codes Commerciaux
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Suivi des apporteurs d'affaires, influenceurs et commerciaux terrains sénégalais.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#0B3D2E] hover:bg-[#082a20] text-white text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Code Commercial</span>
          </button>
          <button
            onClick={loadAffiliates}
            disabled={isLoading}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition cursor-pointer"
            title="Actualiser"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {actionFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Marchands Recrutés</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalRecruits}</p>
          <p className="text-[11px] text-slate-500 mt-1">Via l'ensemble des codes promo</p>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
          <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Chiffre d'Affaires Généré</p>
          <p className="text-2xl font-black text-emerald-950 mt-1">{totalRevenue.toLocaleString('fr-FR')} FCFA</p>
          <p className="text-[11px] text-emerald-700 mt-1">Paiements validés par apporteurs</p>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80">
          <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">Commissions à Verser</p>
          <p className="text-2xl font-black text-amber-950 mt-1">{totalCommissions.toLocaleString('fr-FR')} FCFA</p>
          <p className="text-[11px] text-amber-700 mt-1">Base moyenne de 15% par vente</p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-3">Code Promo</th>
              <th className="py-3 px-3">Partenaire</th>
              <th className="py-3 px-3">Téléphone</th>
              <th className="py-3 px-3 text-center">Taux</th>
              <th className="py-3 px-3 text-center">Inscrits</th>
              <th className="py-3 px-3 text-center">Abonnés Payants</th>
              <th className="py-3 px-3 text-right">CA Généré</th>
              <th className="py-3 px-3 text-right">Commission Due</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <span>Chargement des partenaires...</span>
                </td>
              </tr>
            ) : affiliates.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  Aucun code commercial enregistré pour le moment.
                </td>
              </tr>
            ) : (
              affiliates.map((aff) => (
                <tr key={aff.id} className="hover:bg-slate-50/80 transition font-medium text-slate-800">
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(aff.code)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-mono font-bold text-emerald-900 hover:bg-emerald-100 transition cursor-pointer"
                      title="Copier le code"
                    >
                      <span>{aff.code}</span>
                      {copiedCode === aff.code ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-slate-400" />
                      )}
                    </button>
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">{aff.name}</td>
                  <td className="py-3 px-3 text-slate-600">{aff.phone}</td>
                  <td className="py-3 px-3 text-center font-bold text-amber-700 bg-amber-50/50 rounded-lg">
                    {aff.commissionPercent}%
                  </td>
                  <td className="py-3 px-3 text-center font-bold">{aff.recruitedCount}</td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      {aff.activeSubscribersCount} actif(s)
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    {(aff.totalRevenueXof || 0).toLocaleString('fr-FR')} FCFA
                  </td>
                  <td className="py-3 px-3 text-right font-black text-emerald-700">
                    {(aff.commissionXof || 0).toLocaleString('fr-FR')} FCFA
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Add Partner */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Nouveau Partenaire Commercial</h3>
            <form onSubmit={handleCreateAffiliate} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Code Commercial (Ex: DIALLO26)
                </label>
                <input
                  type="text"
                  required
                  value={newCode}
                  onChange={e => setNewCode(e.target.value.toUpperCase())}
                  placeholder="EX: AMINE26"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono font-bold text-sm uppercase focus:ring-2 focus:ring-[#0B3D2E] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Nom du Commercial ou Partenaire
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Ex: Babacar Diagne"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#0B3D2E] outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Téléphone WhatsApp
                  </label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={e => setNewPhone(e.target.value)}
                    placeholder="+221 77..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#0B3D2E] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Commission (%)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newCommission}
                    onChange={e => setNewCommission(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-[#0B3D2E] outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Notes ou Quartier d'action (Optionnel)
                </label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  placeholder="Ex: Prospection Sandaga & HLM"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#0B3D2E] outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-[#0B3D2E] hover:bg-[#082a20] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Enregistrement...' : 'Créer le code commercial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
