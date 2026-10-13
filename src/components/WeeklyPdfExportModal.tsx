import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileDown,
  Printer,
  Share2,
  Check,
  X,
  Calendar,
  Sparkles,
  MessageCircle,
  Eye,
  CheckSquare,
  FileText,
  Copy
} from 'lucide-react';
import { ContentAssignment, BusinessProfile, Plan } from '../types';
import { downloadWeeklyPdf, openPrintWeeklyWindow } from '../utils/generateWeeklyPdf';

interface WeeklyPdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignments: ContentAssignment[];
  profile: BusinessProfile | null;
  plan: Plan | null;
}

export const WeeklyPdfExportModal: React.FC<WeeklyPdfExportModalProps> = ({
  isOpen,
  onClose,
  assignments,
  profile,
  plan
}) => {
  const [includeWolof, setIncludeWolof] = React.useState(true);
  const [includeClosingTips, setIncludeClosingTips] = React.useState(true);
  const [includeChecklist, setIncludeChecklist] = React.useState(true);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [isCopied, setIsCopied] = React.useState(false);
  const [showTextPreview, setShowTextPreview] = React.useState(false);

  if (!isOpen) return null;

  const businessName = profile?.businessName || 'Mon Activité';
  const whatsappNumber = profile?.whatsappNumber || '+221 77 000 00 00';
  const neighborhood = profile?.neighborhood || 'Dakar';

  const handleDownload = () => {
    setIsDownloading(true);
    try {
      downloadWeeklyPdf(assignments, profile, plan, {
        includeWolof,
        includeClosingTips,
        includeChecklist
      });
    } catch (err) {
      console.error('Erreur lors de la génération du PDF :', err);
    } finally {
      setTimeout(() => setIsDownloading(false), 1200);
    }
  };

  const handlePrint = () => {
    try {
      openPrintWeeklyWindow(assignments, profile, plan, {
        includeWolof,
        includeClosingTips,
        includeChecklist
      });
    } catch (err) {
      console.error('Erreur ouverture impression :', err);
    }
  };

  const generateWhatsAppSummaryText = () => {
    let msg = `📅 *PLANNING ÉDITORIAL DE LA SEMAINE — ${businessName.toUpperCase()}*\n`;
    msg += `📍 ${neighborhood} • 📱 ${whatsappNumber}\n\n`;

    assignments.forEach((assignment, index) => {
      const idea = assignment.idea;
      if (!idea) return;
      msg += `📌 *${(idea.suggestedDay || `Post #${index + 1}`).toUpperCase()}* (${idea.suggestedTime || '12h00'})\n`;
      msg += `🎯 *Objectif :* ${idea.objective}\n`;
      msg += `📝 *Titre :* ${idea.title}\n`;
      if (includeWolof && idea.wolofSnippet) {
        msg += `🇸🇳 *Accroche Wolof :* « ${idea.wolofSnippet} »\n`;
      }
      msg += `👉 *CTA :* ${idea.callToAction}\n`;
      msg += `─────────────────────\n`;
    });

    if (includeClosingTips) {
      msg += `\n💡 *Rappel Closing :* Répondre aux messages WhatsApp en moins de 5 min & proposer Wave ou livraison sécurisée !`;
    }

    return msg;
  };

  const handleCopyText = async () => {
    const text = generateWhatsAppSummaryText();
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleShareWhatsApp = () => {
    const text = generateWhatsAppSummaryText();
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-5 sm:p-6 relative">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-400 text-slate-950 shadow-md">
                <FileDown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  Récapitulatif Hebdomadaire (PDF)
                </h3>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Imprimez ou téléchargez la feuille de route éditoriale de {businessName}
                </p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm">
            {/* Quick summary banner */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-sm">
                  {assignments.length}
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-sm">
                    {assignments.length} publications calibrées
                  </div>
                  <div className="text-xs text-slate-500">
                    Format A4 imprimable • Prêt pour affichage boutique
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/70 px-2.5 py-1 rounded-full">
                Prêt à imprimer
              </span>
            </div>

            {/* Customization options */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Options de personnalisation du document
              </h4>

              <div className="space-y-2.5 bg-white border border-slate-200 rounded-2xl p-3.5">
                <label className="flex items-center justify-between cursor-pointer select-none">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeWolof}
                      onChange={(e) => setIncludeWolof(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800">
                      Inclure les accroches en Wolof & traductions
                    </span>
                  </div>
                  <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-medium">
                    Recommandé
                  </span>
                </label>

                <label className="flex items-center justify-between cursor-pointer select-none">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeClosingTips}
                      onChange={(e) => setIncludeClosingTips(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800">
                      Inclure les 4 règles de closing WhatsApp (Al Amin Ecom)
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                    Ventes
                  </span>
                </label>

                <label className="flex items-center justify-between cursor-pointer select-none">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeChecklist}
                      onChange={(e) => setIncludeChecklist(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800">
                      Cases à cocher de suivi physique (Préparé, Publié, Encaissé)
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded font-medium">
                    Pratique
                  </span>
                </label>
              </div>
            </div>

            {/* List preview of days */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Aperçu du contenu inclus ({assignments.length} jours)
                </span>
                <button
                  type="button"
                  onClick={() => setShowTextPreview(!showTextPreview)}
                  className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold cursor-pointer"
                >
                  {showTextPreview ? 'Masquer texte' : 'Voir le texte'}
                </button>
              </div>

              {showTextPreview ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {generateWhatsAppSummaryText()}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {assignments.slice(0, 6).map((item, idx) => {
                    const idea = item.idea;
                    if (!idea) return null;
                    return (
                      <div
                        key={idea.id || idx}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2 text-xs"
                      >
                        <span className="font-bold text-emerald-800 shrink-0">
                          {idea.suggestedDay || `J${idx + 1}`} :
                        </span>
                        <span className="text-slate-700 truncate" title={idea.title}>
                          {idea.title}
                        </span>
                      </div>
                    );
                  })}
                  {assignments.length > 6 && (
                    <div className="p-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs flex items-center justify-center font-medium">
                      + {assignments.length - 6} autres publications incluses
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center gap-2.5">
            <button
              id="btn-download-pdf-confirm"
              onClick={handleDownload}
              disabled={isDownloading}
              className="w-full sm:flex-1 py-3 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isDownloading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Génération du PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4" />
                  <span>Télécharger le PDF (.pdf)</span>
                </>
              )}
            </button>

            <button
              id="btn-print-pdf-confirm"
              onClick={handlePrint}
              className="w-full sm:w-auto py-3 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-sm border border-slate-300 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              title="Ouvrir la fenêtre d'impression"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Imprimer</span>
            </button>

            <button
              id="btn-share-whatsapp-summary"
              onClick={handleShareWhatsApp}
              className="w-full sm:w-auto py-3 px-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-sm border border-emerald-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              title="Partager le récapitulatif sur WhatsApp"
            >
              <Share2 className="w-4 h-4 text-emerald-700" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>

            <button
              id="btn-copy-summary-text"
              onClick={handleCopyText}
              className="w-full sm:w-auto py-3 px-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 font-medium text-sm border border-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              title="Copier le texte"
            >
              {isCopied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4 text-slate-600" />
              )}
              <span className="sm:hidden text-xs">Copier le texte</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
