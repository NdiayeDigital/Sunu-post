import React, { useState } from 'react';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  RefreshCw,
  Phone,
  AlertTriangle,
  ArrowDownRight,
  TrendingUp,
  Wallet,
  MessageCircle,
  FileSpreadsheet,
  Download,
  Check
} from 'lucide-react';
import { Payment } from '../../types';
import { exportToCsv } from '../../utils/exportCsvHelper';
import { formatGmtDate } from '../../utils/timezoneHelper';

interface AdminPaymentsViewProps {
  payments: Payment[];
  onApprovePayment: (paymentId: string) => void;
  onRejectPayment: (paymentId: string) => void;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const AdminPaymentsView: React.FC<AdminPaymentsViewProps> = ({
  payments,
  onApprovePayment,
  onRejectPayment,
  onRefresh,
  isLoading
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [providerFilter, setProviderFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionProcessingId, setActionProcessingId] = useState<string | null>(null);
  const [exportedToast, setExportedToast] = useState(false);

  // Filtered Payments
  const filteredPayments = payments.filter(p => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      (p.businessName && p.businessName.toLowerCase().includes(term)) ||
      (p.userName && p.userName.toLowerCase().includes(term)) ||
      (p.reference && p.reference.toLowerCase().includes(term)) ||
      (p.senderPhone && p.senderPhone.includes(term));

    const matchesProvider =
      providerFilter === 'all' || p.provider === providerFilter;

    const matchesStatus =
      statusFilter === 'all' || p.status === statusFilter;

    return matchesSearch && matchesProvider && matchesStatus;
  });

  // Export Transactions to CSV / Excel
  const handleExportPaymentsCsv = () => {
    const headers = [
      'Référence Transaction',
      'Date & Heure (GMT)',
      'Nom du Commerçant',
      'Téléphone Émetteur / Wave',
      'Nom de la Boutique',
      'Montant (FCFA)',
      'Fournisseur Paiement',
      'Formule / Pack',
      'Statut Transaction',
      'Statut Facturation',
      'N° Reçu Officiel',
      'Date Validation (GMT)',
      'Notes Internes'
    ];

    const rows = filteredPayments.map(p => [
      p.reference,
      formatGmtDate(p.createdAt, { showTime: true }),
      p.userName || 'Commerçant',
      p.senderPhone || p.userPhone || '',
      p.businessName || '',
      p.amountXof,
      p.provider,
      p.planName,
      p.status === 'PAID' ? 'Validé' : p.status === 'PENDING_CONFIRMATION' ? 'En attente' : 'Rejeté',
      p.invoiceStatus || 'N/A',
      p.receiptNumber || 'N/A',
      p.approvedAt ? formatGmtDate(p.approvedAt, { showTime: true }) : 'N/A',
      p.notes || ''
    ]);

    const dateStr = new Date().toISOString().split('T')[0];
    exportToCsv(`sunupost-transactions-${dateStr}`, headers, rows);

    setExportedToast(true);
    setTimeout(() => setExportedToast(false), 3000);
  };

  // Calculate quick stats
  const pendingCount = payments.filter(p => p.status === 'PENDING_CONFIRMATION').length;
  const approvedCount = payments.filter(p => p.status === 'PAID').length;
  const totalRevenue = payments
    .filter(p => p.status === 'PAID')
    .reduce((sum, p) => sum + p.amountXof, 0);

  const handleApprove = async (id: string) => {
    setActionProcessingId(id);
    try {
      await onApprovePayment(id);
    } finally {
      setActionProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionProcessingId(id);
    try {
      await onRejectPayment(id);
    } finally {
      setActionProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Export Success */}
      {exportedToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-700 text-white text-xs font-bold flex items-center justify-between shadow-lg animate-in fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-300" />
            <span>Journal des transactions exporté avec succès ({filteredPayments.length} transactions) !</span>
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

      {/* Header & KPI Summary */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-800 text-xs font-bold mb-2">
              <Wallet className="w-3.5 h-3.5 text-sky-600" />
              <span>Gestion Financière Wave & Validation des Règlements</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Transactions & Validation Wave Sénégal
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Suivi des règlements Wave Sénégal. Le délai moyen de confirmation est de 15 à 30 minutes, avec émission automatique de facture et reçu officiel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Export CSV Button */}
            <button
              type="button"
              onClick={handleExportPaymentsCsv}
              className="px-3.5 py-2 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-2 cursor-pointer"
              title="Exporter l'historique complet des transactions au format Excel / CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
              <span>Export Excel / CSV ({filteredPayments.length})</span>
            </button>

            {pendingCount > 0 && (
              <span className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs animate-pulse">
                ⚠️ {pendingCount} en attente
              </span>
            )}
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
                title="Actualiser"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* 3 Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <div className="text-xs text-slate-500 font-semibold">Total Transactions</div>
            <div className="text-2xl font-black text-slate-900">{payments.length}</div>
            <div className="text-[11px] text-slate-400">{approvedCount} paiements confirmés</div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
            <div className="text-xs text-amber-800 font-semibold">En Attente de Validation (~30 min)</div>
            <div className="text-2xl font-black text-amber-900">{pendingCount}</div>
            <div className="text-[11px] text-amber-700">Validation manuelle ou Webhook</div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <div className="text-xs text-emerald-800 font-semibold">Chiffre d'Affaires Encaissé</div>
            <div className="text-2xl font-black text-emerald-900">
              {totalRevenue.toLocaleString('fr-FR')} FCFA
            </div>
            <div className="text-[11px] text-emerald-700">🌊 Wave Sénégal & Abonnements</div>
          </div>
        </div>
      </div>

      {/* Filter Bar & Table */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par référence, marchand, boutique ou téléphone..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={providerFilter}
              onChange={e => setProviderFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold text-slate-700 focus:outline-none"
            >
              <option value="all">Tous les opérateurs</option>
              <option value="WAVE">🌊 Wave Sénégal (Principal)</option>
              <option value="ORANGE_MONEY">🟠 Orange Money</option>
              <option value="FREE_MONEY">🔴 Free Money</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold text-slate-700 focus:outline-none"
            >
              <option value="all">Tous les statuts</option>
              <option value="PENDING_CONFIRMATION">En attente de confirmation (~30 min)</option>
              <option value="PAID">Validé (Facture & Reçu émis)</option>
              <option value="FAILED">Rejeté</option>
            </select>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                <th className="py-3 px-3 rounded-l-xl">Date & Heure</th>
                <th className="py-3 px-3">Commerçant & Boutique</th>
                <th className="py-3 px-3">Opérateur & Réf.</th>
                <th className="py-3 px-3">Formule & Montant</th>
                <th className="py-3 px-3">Statut & Facturation</th>
                <th className="py-3 px-3 text-right rounded-r-xl">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Aucune transaction trouvée pour ces critères.
                  </td>
                </tr>
              ) : (
                filteredPayments.map(payment => (
                  <tr key={payment.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 text-slate-600 font-mono text-[11px] whitespace-nowrap">
                      {formatGmtDate(payment.createdAt, { showTime: true })}
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{payment.userName || 'Commerçant'}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{payment.senderPhone || 'Numéro masqué'}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1 font-bold text-sky-700">
                        🌊 Wave Sénégal
                      </span>
                      <div className="font-mono text-[11px] text-slate-700 font-bold bg-slate-100 px-2 py-0.5 rounded-md block mt-0.5">
                        {payment.reference}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-black text-slate-900 text-sm">
                        {payment.amountXof.toLocaleString('fr-FR')} FCFA
                      </div>
                      <div className="text-[10px] font-bold text-slate-500">
                        {payment.planName}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="space-y-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            payment.status === 'PAID'
                              ? 'bg-emerald-100 text-emerald-800'
                              : payment.status === 'FAILED'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800 animate-pulse'
                          }`}
                        >
                          {payment.status === 'PAID'
                            ? '✅ Validé'
                            : payment.status === 'FAILED'
                            ? '❌ Rejeté'
                            : '⏳ Délai ~30 min'}
                        </span>

                        {payment.receiptNumber && (
                          <div className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Reçu : {payment.receiptNumber}
                          </div>
                        )}
                        {payment.invoiceStatus && (
                          <div className="text-[9px] text-slate-500">
                            {payment.invoiceStatus === 'RECEIPT_VALIDATED' ? 'Facture officielle émise' : payment.invoiceStatus}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                      {payment.senderPhone && (
                        <>
                          <a
                            href={`https://wa.me/${payment.senderPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                              `Bonjour ${payment.userName || 'cher commerçant'}, votre période d’essai se termine ce soir, voici le lien Wave pour renouveler : https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/ (Pack Pro 4 900 FCFA/mois).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            id={`btn-relance-wave-${payment.id}`}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-[11px] transition cursor-pointer border border-amber-300 shadow-2xs"
                            title="Envoyer template WhatsApp : Relance fin d'essai"
                          >
                            <MessageCircle className="w-3 h-3 text-amber-600" />
                            <span className="hidden sm:inline">Relance Wave</span>
                          </a>

                          <a
                            href={`https://wa.me/${payment.senderPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                              `Bonjour ${payment.userName || 'cher commerçant'} ! Je vous contacte concernant votre paiement Wave Sénégal de ${payment.amountXof.toLocaleString('fr-FR')} FCFA (${payment.planName}, Réf: ${payment.reference}) sur SunuPost.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] transition cursor-pointer border border-emerald-200"
                            title="Échanger sur WhatsApp avec le client"
                          >
                            <MessageCircle className="w-3 h-3 text-emerald-600" />
                            <span className="hidden sm:inline">WhatsApp</span>
                          </a>
                        </>
                      )}

                      {payment.status === 'PENDING_CONFIRMATION' ? (
                        <>
                          <button
                            onClick={() => handleApprove(payment.id)}
                            disabled={actionProcessingId === payment.id}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs transition active:scale-95 disabled:opacity-50"
                          >
                            {actionProcessingId === payment.id ? '...' : 'Valider'}
                          </button>
                          <button
                            onClick={() => handleReject(payment.id)}
                            disabled={actionProcessingId === payment.id}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs cursor-pointer transition"
                          >
                            Rejeter
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Traité</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
