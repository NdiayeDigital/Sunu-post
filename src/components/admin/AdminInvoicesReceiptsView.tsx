import React, { useState, useMemo } from 'react';
import {
  FileText,
  Receipt,
  Search,
  CheckCircle2,
  Clock,
  Send,
  Printer,
  Copy,
  Download,
  Phone,
  Store,
  Calendar,
  DollarSign,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Filter,
  Check,
  X,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { Payment, User } from '../../types';
import { WaveLogo, WAVE_PAYMENT_URL } from '../WaveLogo';

interface AdminInvoicesReceiptsViewProps {
  payments?: Payment[];
  users?: any[];
  onApprovePayment?: (paymentId: string) => Promise<void>;
  onRefresh?: () => Promise<void>;
}

export const AdminInvoicesReceiptsView: React.FC<AdminInvoicesReceiptsViewProps> = ({
  payments = [],
  users = [],
  onApprovePayment,
  onRefresh
}) => {
  // Tabs: 'ALL' | 'RECEIPTS' (Payés) | 'INVOICES' (En attente)
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'RECEIPTS' | 'INVOICES'>('RECEIPTS');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<{
    type: 'RECEIPT' | 'INVOICE';
    merchantName: string;
    businessName: string;
    phone: string;
    email: string;
    docNumber: string;
    date: string;
    paidAt?: string;
    planName: string;
    amountXof: number;
    reference: string;
    paymentId?: string;
    status: 'PAID' | 'PENDING';
  } | null>(null);

  // Normalize and combine payments & users without confirmed payments
  const processedItems = useMemo(() => {
    const items: Array<{
      id: string;
      type: 'RECEIPT' | 'INVOICE';
      merchantName: string;
      businessName: string;
      phone: string;
      email: string;
      docNumber: string;
      date: string;
      paidAt?: string;
      planName: string;
      amountXof: number;
      reference: string;
      paymentId?: string;
      status: 'PAID' | 'PENDING';
      paymentProvider?: string;
    }> = [];

    // 1. Existing payments in the system
    payments.forEach((p, idx) => {
      const isPaid = p.status === 'PAID' || (p.status as string) === 'APPROVED' || (p.status as string) === 'VALIDATED';
      const associatedUser = users.find(u => u.id === p.userId || u.email === (p as any).userEmail);
      
      const bName = p.businessName || associatedUser?.businessProfile?.businessName || associatedUser?.businessName || 'Boutique Partenaire';
      const mName = p.userName || associatedUser?.name || 'Commerçant SunuPost';
      const phone = p.senderPhone || p.userPhone || associatedUser?.phone || '+221 77 000 00 00';
      const email = associatedUser?.email || (p as any).userEmail || 'contact@commerce.sn';
      const docNum = isPaid ? `REC-2026-${String(idx + 1).padStart(4, '0')}` : `FAC-2026-${String(idx + 1).padStart(4, '0')}`;

      items.push({
        id: p.id || `pmt-${idx}`,
        type: isPaid ? 'RECEIPT' : 'INVOICE',
        merchantName: mName,
        businessName: bName,
        phone,
        email,
        docNumber: docNum,
        date: p.createdAt ? new Date(p.createdAt).toLocaleDateString('fr-FR') : '08/09/2026',
        paidAt: p.paidAt ? new Date(p.paidAt).toLocaleDateString('fr-FR') : undefined,
        planName: p.planName || 'Pack Mensuel Pro',
        amountXof: p.amountXof || 4900,
        reference: p.reference || `WAVE-SN-${1000 + idx}`,
        paymentId: p.id,
        status: isPaid ? 'PAID' : 'PENDING',
        paymentProvider: p.provider || 'WAVE'
      });
    });

    // 2. Add users who haven't paid yet (Free trial or pending renewal) to let admin invoice them
    users.forEach((u, uIdx) => {
      // If user is already represented in payments, skip duplicate
      const alreadyHasPayment = payments.some(p => p.userId === u.id || (p as any).userEmail === u.email);
      if (!alreadyHasPayment && u.role !== 'ADMIN') {
        const bName = u.businessProfile?.businessName || u.businessName || `${u.name} Store`;
        items.push({
          id: `usr-pending-${u.id || uIdx}`,
          type: 'INVOICE',
          merchantName: u.name || 'Commerçant Partenaire',
          businessName: bName,
          phone: u.phone || '+221 77 000 00 00',
          email: u.email || 'commercant@sunupost.sn',
          docNumber: `FAC-REL-2026-${String(uIdx + 10).padStart(4, '0')}`,
          date: u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : '08/09/2026',
          planName: u.planTier === 'VIP_ANNUAL' ? 'Pack VIP Annuel' : 'Pack Mensuel Pro',
          amountXof: u.planTier === 'VIP_ANNUAL' ? 39000 : 4900,
          reference: `ATTENTE-WAVE-${u.id?.slice(0, 6) || 'PRO'}`,
          status: 'PENDING',
          paymentProvider: 'WAVE'
        });
      }
    });

    return items;
  }, [payments, users]);

  // Filtering
  const filteredItems = useMemo(() => {
    return processedItems.filter(item => {
      if (activeFilter === 'RECEIPTS' && item.type !== 'RECEIPT') return false;
      if (activeFilter === 'INVOICES' && item.type !== 'INVOICE') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          item.merchantName.toLowerCase().includes(q) ||
          item.businessName.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.docNumber.toLowerCase().includes(q) ||
          item.reference.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [processedItems, activeFilter, searchQuery]);

  // Totals KPI
  const stats = useMemo(() => {
    const receipts = processedItems.filter(i => i.type === 'RECEIPT');
    const invoices = processedItems.filter(i => i.type === 'INVOICE');
    const totalPaidAmount = receipts.reduce((acc, curr) => acc + curr.amountXof, 0);
    const totalPendingAmount = invoices.reduce((acc, curr) => acc + curr.amountXof, 0);

    return {
      receiptsCount: receipts.length,
      invoicesCount: invoices.length,
      totalPaidAmount,
      totalPendingAmount
    };
  }, [processedItems]);

  // Clean phone number for WhatsApp
  const sanitizePhone = (phone: string) => {
    let clean = phone.replace(/[^0-9]/g, '');
    if (clean.length === 9 && (clean.startsWith('77') || clean.startsWith('78') || clean.startsWith('76') || clean.startsWith('70') || clean.startsWith('75'))) {
      clean = '221' + clean;
    }
    return clean || '221770000000';
  };

  // Generate Receipt WhatsApp Message
  const getReceiptMessage = (item: typeof processedItems[0]) => {
    return `🧾 *REÇU OFFICIEL DE PAIEMENT - SUNUPOST SÉNÉGAL*
Numéro : ${item.docNumber}
Date : ${item.paidAt || item.date}
Réf. Transaction : ${item.reference}

👤 *Commerçant :* ${item.merchantName}
🏬 *Boutique :* ${item.businessName}
📦 *Formule Activée :* ${item.planName}
💰 *Montant Réglé :* ${item.amountXof.toLocaleString('fr-FR')} FCFA
✅ *Mode de Paiement :* Wave Mobile Money (Validé)

Votre accès complet et illimité à l'assistant éditorial SunuPost est actif. Merci pour votre confiance et plein succès dans vos ventes !

_SunuPost • Plateforme d'Accompagnement Commercial • Dakar, Sénégal_`;
  };

  // Generate Invoice WhatsApp Message
  const getInvoiceMessage = (item: typeof processedItems[0]) => {
    return `📄 *FACTURE SUNUPOST N° ${item.docNumber}*
Date d'émission : ${item.date}
Statut : En attente de règlement

👤 *Destinataire :* ${item.merchantName} (${item.businessName})
📦 *Formule :* ${item.planName}
💰 *Montant Total :* ${item.amountXof.toLocaleString('fr-FR')} FCFA

Pour régler directement et instantanément via *Wave Sénégal* (aucun frais) :
👉 Cliquez sur ce lien sécurisé : ${WAVE_PAYMENT_URL}

Une fois le règlement effectué, vos accès complets seront activés immédiatement.
Merci pour votre fidélité !

_SunuPost • Dakar, Sénégal_`;
  };

  // Handle WhatsApp Send
  const handleSendWhatsApp = (item: typeof processedItems[0]) => {
    const text = item.type === 'RECEIPT' ? getReceiptMessage(item) : getInvoiceMessage(item);
    const phone = sanitizePhone(item.phone);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Copy message to clipboard
  const handleCopyText = (item: typeof processedItems[0]) => {
    const text = item.type === 'RECEIPT' ? getReceiptMessage(item) : getInvoiceMessage(item);
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="p-2 rounded-xl bg-[#0B3D2E] text-white">
              <Receipt className="w-5 h-5" />
            </span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Factures & Reçus Commerçants
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Envoyez directement les <strong>reçus officiels</strong> aux commerçants ayant payé via Wave, et émettez des <strong>factures avec lien de règlement</strong> pour ceux en attente.
          </p>
        </div>

        {onRefresh && (
          <button
            onClick={onRefresh}
            className="self-start md:self-auto px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Actualiser les flux</span>
          </button>
        )}
      </div>

      {/* KPI Cards: Reçus validés vs Factures en attente */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Reçus de paiement validés */}
        <div className="bg-white rounded-[20px] p-5 border border-emerald-100 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {stats.receiptsCount} payés
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500">Reçus Validés (Encaissés)</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">
            {stats.totalPaidAmount.toLocaleString('fr-FR')} FCFA
          </h3>
          <p className="text-[11px] text-emerald-700 font-medium mt-1">
            Règlements Wave confirmés prêts à l'envoi
          </p>
        </div>

        {/* Card 2: Factures en attente */}
        <div className="bg-white rounded-[20px] p-5 border border-amber-100 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
              {stats.invoicesCount} en attente
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500">Factures à Régler (À Recouvrer)</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">
            {stats.totalPendingAmount.toLocaleString('fr-FR')} FCFA
          </h3>
          <p className="text-[11px] text-amber-700 font-medium mt-1">
            Commerçants à relancer avec le lien Wave
          </p>
        </div>

        {/* Card 3: Passerelle Wave Officielle */}
        <div className="bg-[#1DC4FF]/10 rounded-[20px] p-5 border border-[#1DC4FF]/30 shadow-xs relative overflow-hidden sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-3">
            <WaveLogo size={32} variant="badge" />
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#1DC4FF] text-white">
              Lien Actif
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-700">Paiement Direct Wave Sénégal</p>
          <p className="text-[11px] text-slate-600 font-medium mt-1 truncate">
            {WAVE_PAYMENT_URL}
          </p>
          <a
            href={WAVE_PAYMENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 mt-2 hover:underline"
          >
            <span>Tester le lien commerçant</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Tabs Filter & Search Bar */}
      <div className="bg-white rounded-[22px] p-4 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Tabs */}
          <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => setActiveFilter('RECEIPTS')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                activeFilter === 'RECEIPTS'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Reçus Validés ({stats.receiptsCount})</span>
            </button>

            <button
              onClick={() => setActiveFilter('INVOICES')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                activeFilter === 'INVOICES'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Factures en Attente ({stats.invoicesCount})</span>
            </button>

            <button
              onClick={() => setActiveFilter('ALL')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                activeFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Tous ({processedItems.length})</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Rechercher par commerçant, boutique, tél..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3D2E]"
            />
          </div>
        </div>

        {/* Informative helper pill */}
        <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>
              {activeFilter === 'RECEIPTS' && "Liste des commerçants ayant payé : envoyez-leur leur reçu officiel par WhatsApp ou imprimez-le."}
              {activeFilter === 'INVOICES' && "Liste des commerçants avec facture à régler : envoyez-leur le rappel par WhatsApp avec le lien Wave."}
              {activeFilter === 'ALL' && "Tous les dossiers de facturation et reçus des commerçants."}
            </span>
          </div>
          <span className="font-bold text-slate-700">{filteredItems.length} dossier(s)</span>
        </div>
      </div>

      {/* Main Merchants List */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-[24px] p-12 text-center border border-slate-100 shadow-xs space-y-3">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-slate-800">Aucun dossier trouvé</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Aucun commerçant ne correspond aux critères de filtre ou de recherche actuellement appliqués.
            </p>
          </div>
        ) : (
          filteredItems.map(item => {
            const isPaid = item.type === 'RECEIPT';

            return (
              <div
                key={item.id}
                className={`bg-white rounded-[22px] p-5 border transition shadow-xs hover:shadow-md ${
                  isPaid ? 'border-slate-100 hover:border-emerald-200' : 'border-amber-100 hover:border-amber-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Merchant & Business Info */}
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 shadow-xs ${
                        isPaid ? 'bg-[#0B3D2E] text-white' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {item.businessName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h4 className="text-base font-bold text-slate-900 leading-tight">
                          {item.businessName}
                        </h4>
                        <span
                          className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isPaid ? 'PAYÉ PAR WAVE' : 'FACTURE EN ATTENTE'}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {item.docNumber}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700 flex items-center gap-1">
                          👤 {item.merchantName}
                        </span>
                        <span className="flex items-center gap-1 text-slate-600">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {item.phone}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span>{item.email}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
                          {item.planName}
                        </span>
                        <span className="text-xs font-black text-slate-900">
                          {item.amountXof.toLocaleString('fr-FR')} FCFA
                        </span>
                        {isPaid && (
                          <span className="text-[11px] text-emerald-700 font-medium">
                            Réf : {item.reference}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400">
                          Émis le {item.date}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    {/* Send WhatsApp (Receipt or Invoice) */}
                    <button
                      onClick={() => handleSendWhatsApp(item)}
                      className={`px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-xs ${
                        isPaid
                          ? 'bg-[#25D366] hover:bg-[#20bd5a] text-white'
                          : 'bg-amber-600 hover:bg-amber-700 text-white'
                      }`}
                      title={isPaid ? "Envoyer le reçu de paiement par WhatsApp" : "Envoyer la facture et le lien Wave par WhatsApp"}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isPaid ? 'Envoyer le Reçu' : 'Envoyer la Facture'}</span>
                    </button>

                    {/* Preview / Print Modal Button */}
                    <button
                      onClick={() => setSelectedDoc(item)}
                      className="px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Aperçu et impression du document"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-500" />
                      <span>Aperçu Document</span>
                    </button>

                    {/* Copy Text Button */}
                    <button
                      onClick={() => handleCopyText(item)}
                      className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition cursor-pointer"
                      title="Copier le texte complet"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    {/* Manual Approve Button for Pending Invoices */}
                    {!isPaid && item.paymentId && onApprovePayment && (
                      <button
                        onClick={async () => {
                          if (confirm(`Confirmez-vous avoir reçu le paiement de ${item.amountXof.toLocaleString('fr-FR')} FCFA pour ${item.businessName} ?`)) {
                            await onApprovePayment(item.paymentId!);
                            if (onRefresh) await onRefresh();
                          }
                        }}
                        className="px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5 border border-emerald-200 transition cursor-pointer"
                        title="Valider le paiement manuellement"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Marquer Payé</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* =========================================================================
          DOCUMENT PREVIEW & PRINT MODAL (Reçu Officiel / Facture Proforma)
      ========================================================================= */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 animate-in fade-in">
            {/* Modal Top Bar */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm">
                  {selectedDoc.type === 'RECEIPT' ? 'Reçu Officiel de Paiement' : 'Facture Commerciale'}
                </span>
                <span className="text-xs text-slate-400 font-mono">({selectedDoc.docNumber})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimer / PDF</span>
                </button>
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Document Body */}
            <div className="p-8 space-y-6 text-slate-800 bg-white" id="printable-doc">
              {/* Document Header */}
              <div className="flex items-start justify-between border-b border-slate-200 pb-6">
                <div>
                  <h3 className="text-2xl font-black text-[#0B3D2E] tracking-tight">
                    SunuPost
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">
                    Plateforme Digitale des Commerçants du Sénégal
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Al Amin Ecom • Dakar, Sénégal<br />
                    Tél / Support WhatsApp : +221 77 000 00 00
                  </p>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-block text-xs font-black px-3 py-1 rounded-full mb-2 ${
                      selectedDoc.type === 'RECEIPT'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {selectedDoc.type === 'RECEIPT' ? 'REÇU DE RÈGLEMENT' : 'FACTURE COMMERCIALE'}
                  </span>
                  <p className="text-xs font-mono font-bold text-slate-800">{selectedDoc.docNumber}</p>
                  <p className="text-xs text-slate-500">Date d'émission : {selectedDoc.date}</p>
                  {selectedDoc.paidAt && (
                    <p className="text-xs text-emerald-700 font-semibold">Payé le : {selectedDoc.paidAt}</p>
                  )}
                </div>
              </div>

              {/* Client / Merchant Info Box */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Émis par :
                  </p>
                  <p className="text-xs font-bold text-slate-900">SunuPost Services</p>
                  <p className="text-xs text-slate-600">Assistant Éditorial & Closing WhatsApp</p>
                  <p className="text-xs text-slate-500">contact@sunupost.sn</p>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Client / Commerçant :
                  </p>
                  <p className="text-xs font-bold text-slate-900">{selectedDoc.businessName}</p>
                  <p className="text-xs text-slate-700">Responsable : {selectedDoc.merchantName}</p>
                  <p className="text-xs text-slate-600">Tél : {selectedDoc.phone}</p>
                  <p className="text-xs text-slate-500">{selectedDoc.email}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Désignation de l'offre</th>
                      <th className="p-3 text-center">Période</th>
                      <th className="p-3 text-right">Montant (FCFA)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-3">
                        <p className="font-bold text-slate-900">{selectedDoc.planName}</p>
                        <p className="text-[11px] text-slate-500">
                          Accès illimité aux scripts d'accroche, calendrier hebdomadaire et assistant de vente WhatsApp.
                        </p>
                      </td>
                      <td className="p-3 text-center text-slate-600 font-medium">30 jours</td>
                      <td className="p-3 text-right font-bold text-slate-900">
                        {selectedDoc.amountXof.toLocaleString('fr-FR')} FCFA
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                    <tr>
                      <td colSpan={2} className="p-3 text-right text-slate-700">Total Net :</td>
                      <td className="p-3 text-right text-base font-black text-slate-900">
                        {selectedDoc.amountXof.toLocaleString('fr-FR')} FCFA
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Status Stamp & Payment Instructions */}
              {selectedDoc.type === 'RECEIPT' ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>RÈGLEMENT CONFIRMÉ PAR WAVE SÉNÉGAL</span>
                    </p>
                    <p className="text-[11px] text-emerald-700 font-mono">
                      Réf. Transaction : {selectedDoc.reference}
                    </p>
                  </div>
                  <div className="w-16 h-16 rounded-full border-2 border-emerald-600 border-dashed flex items-center justify-center text-emerald-800 font-black text-[10px] transform -rotate-12 select-none">
                    PAYÉ WAVE
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                  <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>FACTURE EN ATTENTE DE RÈGLEMENT</span>
                  </p>
                  <p className="text-xs text-amber-800">
                    Veuillez procéder au règlement de <strong>{selectedDoc.amountXof.toLocaleString('fr-FR')} FCFA</strong> via Wave Sénégal en cliquant sur le bouton officiel ci-dessous.
                  </p>
                  <div className="pt-2">
                    <a
                      href={WAVE_PAYMENT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1DC4FF] text-white font-black text-xs shadow-xs hover:bg-[#12bbf7]"
                    >
                      <WaveLogo size={18} variant="badge" />
                      <span>Payer {selectedDoc.amountXof.toLocaleString('fr-FR')} FCFA par Wave</span>
                    </a>
                  </div>
                </div>
              )}

              {/* Legal Notes */}
              <div className="text-[10px] text-slate-400 text-center border-t border-slate-100 pt-4">
                SunuPost • Document généré électroniquement • Valable sans signature manuscrite pour la comptabilité commerciale.
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setSelectedDoc(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition cursor-pointer"
              >
                Fermer
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSendWhatsApp(selectedDoc as any)}
                  className="px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Envoyer au commerçant sur WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
