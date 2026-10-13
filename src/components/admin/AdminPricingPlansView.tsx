import React, { useState, useEffect } from 'react';
import { Tag, Check, Sparkles, AlertCircle, CheckCircle2, RefreshCw, Edit3, DollarSign } from 'lucide-react';
import { Plan } from '../../types';
import { PLANS } from '../../data/seedData';
import { safeFetchJson } from '../../utils/safeFetch';

export const AdminPricingPlansView: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>(PLANS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

  const [formPrice, setFormPrice] = useState<number>(0);
  const [formOriginalPrice, setFormOriginalPrice] = useState<number | undefined>(undefined);
  const [formBadge, setFormBadge] = useState<string>('');
  const [formName, setFormName] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadPlans = async () => {
    setIsLoading(true);
    try {
      const data = await safeFetchJson('/api/plans');
      if (data.success && Array.isArray(data.data)) {
        setPlans(data.data);
      }
    } catch {
      // Fallback to static
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleOpenEdit = (plan: Plan) => {
    setEditingPlan(plan);
    setFormName(plan.name);
    setFormPrice(plan.priceXof);
    setFormOriginalPrice(plan.originalPriceXof);
    setFormBadge(plan.badge || '');
    setFeedback(null);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    setIsSaving(true);
    setFeedback(null);
    try {
      let token = '';
      try {
        const adminSessionStr = localStorage.getItem('sunupost_admin_session');
        if (adminSessionStr) {
          const parsed = JSON.parse(adminSessionStr);
          token = parsed?.token || '';
        }
      } catch {}

      const data = await safeFetchJson(`/api/admin/plans/${editingPlan.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formName.trim(),
          priceXof: Number(formPrice),
          originalPriceXof: formOriginalPrice ? Number(formOriginalPrice) : undefined,
          badge: formBadge.trim() || undefined
        })
      });

      if (data.success) {
        setFeedback({ type: 'success', message: 'Tarifs et promotion enregistrés avec succès !' });
        setEditingPlan(null);
        await loadPlans();
        setTimeout(() => setFeedback(null), 4000);
      } else {
        setFeedback({ type: 'error', message: data.error?.message || (typeof data.error === 'string' ? data.error : 'Erreur lors de la mise à jour.') });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Erreur réseau lors de la mise à jour.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-[26px] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Gestion Dynamique des Tarifs & Offres
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Modifiez en direct le prix des packs ou activez des promotions temporaires (Tabaski, Magal, Ramadan) sans toucher au code.
          </p>
        </div>
        <button
          onClick={loadPlans}
          disabled={isLoading}
          className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border border-rose-200 text-rose-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Grid of Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.map((p) => {
          const isPro = p.id === 'plan_mensuel_pro';
          const isVip = p.id === 'plan_annuel_vip';

          return (
            <div
              key={p.id}
              className={`rounded-2xl p-6 border transition flex flex-col justify-between ${
                isPro
                  ? 'border-emerald-300 bg-emerald-50/20 shadow-xs ring-1 ring-emerald-200'
                  : isVip
                  ? 'border-amber-300 bg-amber-50/20 shadow-xs ring-1 ring-amber-200'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-black text-slate-900 text-base">{p.name}</h3>
                  {p.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                      {p.badge}
                    </span>
                  )}
                </div>

                <div className="my-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-slate-900">
                      {p.priceXof === 0 ? 'Gratuit' : `${p.priceXof.toLocaleString('fr-FR')} FCFA`}
                    </span>
                    {p.originalPriceXof && (
                      <span className="text-xs line-through text-slate-400 font-semibold">
                        {p.originalPriceXof.toLocaleString('fr-FR')} FCFA
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {p.billingPeriod === 'annuel' ? 'Facturé par an' : p.priceXof === 0 ? 'Essai 7 jours' : 'Facturé par mois'}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {p.description}
                </p>

                <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-700">
                  <p className="font-semibold">⚡ {p.ideasPerWeek} idées / semaine</p>
                  <p className="text-[11px] text-slate-500">• {p.supportLevel}</p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(p)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Ajuster Prix & Promo</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Edition */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-black text-slate-900 text-base">
                Modifier le tarif : {editingPlan.name}
              </h3>
              <button
                onClick={() => setEditingPlan(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Nom du Forfait
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Prix Actuel (FCFA)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    required
                    value={formPrice}
                    onChange={e => setFormPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-black focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Prix Barré (Optionnel)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={formOriginalPrice || ''}
                    onChange={e => setFormOriginalPrice(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Ex: 8 900"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Badge Promotionnel (Ex: -25% Offre Tabaski)
                </label>
                <input
                  type="text"
                  value={formBadge}
                  onChange={e => setFormBadge(e.target.value)}
                  placeholder="Ex: Offre Spéciale Magal"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#0B3D2E] hover:bg-[#082a20] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? 'Mise à jour...' : 'Appliquer immédiatement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
