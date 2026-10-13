import React, { useState } from 'react';
import { X, ShieldCheck, Download, Trash2, CheckCircle2, AlertTriangle, Eye, Lock, FileText, Loader2 } from 'lucide-react';
import { LogoSP } from '../LogoSP';
import { User, BusinessProfile, Subscription } from '../../types';
import { safeFetchJson } from '../../utils/safeFetch';

interface DataPrivacySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  profile?: BusinessProfile | null;
  subscription?: Subscription | null;
  onAccountDeleted?: () => void;
  onLogout?: () => void;
}

export const DataPrivacySettingsModal: React.FC<DataPrivacySettingsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  profile,
  subscription,
  onAccountDeleted
}) => {
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExportData = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    try {
      const resData = await safeFetchJson('/api/user/privacy/export-data', {
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser?.id || ''
        }
      });
      if (resData.success) {
        // Trigger client-side download as JSON file
        const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(resData.data, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute('href', dataStr);
        downloadAnchor.setAttribute('download', `sunupost-mes-donnees-${currentUser?.name?.replace(/\s+/g, '_') || 'commercant'}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        setActionSuccessMessage('Vos données ont été exportées avec succès au format standard JSON.');
      } else {
        setErrorMessage(resData.error?.message || 'Erreur lors de la génération de l\'archive de données.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossible de joindre le serveur pour l\'exportation.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'SUPPRIMER') {
      setErrorMessage('Veuillez taper le mot exact SUPPRIMER pour confirmer l\'effacement irréversible.');
      return;
    }

    setIsDeleting(true);
    setErrorMessage(null);
    try {
      const resData = await safeFetchJson('/api/user/privacy/delete-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser?.id || ''
        },
        body: JSON.stringify({
          userId: currentUser?.id,
          reason: 'Demande utilisateur droit à l\'oubli (Art. 61 Loi 2008-12)'
        })
      });
      if (resData.success) {
        setActionSuccessMessage('Votre compte et vos données ont été définitivement supprimés.');
        setTimeout(() => {
          onClose();
          if (onAccountDeleted) {
            onAccountDeleted();
          } else {
            window.location.reload();
          }
        }, 1500);
      } else {
        setErrorMessage(resData.error?.message || 'Erreur lors de la suppression du compte.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Erreur réseau lors de la suppression.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="privacy-settings-title" className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Centre de Vos Données Personnelles
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                  Loi 2008-12
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Consultez, exportez ou supprimez vos données conformément à la loi sénégalaise
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
            aria-label="Fermer le centre de données"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700">
          {actionSuccessMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{actionSuccessMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Données actuelles */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <h3 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-emerald-700" />
              <span>Données actuellement enregistrées pour votre compte</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-slate-600 block uppercase font-bold">Identité & Contact</span>
                <span className="font-bold text-slate-900">{currentUser?.name || 'Non renseigné'}</span>
                <span className="text-slate-600 block text-[11px]">{currentUser?.phone || currentUser?.email || 'N/A'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                <span className="text-[10px] text-slate-600 block uppercase font-bold">Enseigne & Quartier</span>
                <span className="font-bold text-slate-900">{profile?.businessName || currentUser?.name || 'Boutique'}</span>
                <span className="text-slate-600 block text-[11px]">{profile?.neighborhood || 'Dakar'} • {profile?.sectorId || 'Commerce'}</span>
              </div>
            </div>
          </div>

          {/* Action 1 : Droit d'Accès & Portabilité (Export JSON) */}
          <div className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-300 transition space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>Droit à la Portabilité des Données (Art. 58)</span>
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  Téléchargez une copie complète et structurée de toutes vos données (profil, publications créées, historique des factures et abonnements) au format JSON.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportData}
                disabled={isExporting}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Exportation...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Télécharger (JSON)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Action 2 : Droit à l'Effacement / Oubli */}
          <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 space-y-3">
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-rose-950 flex items-center gap-1.5">
                <Trash2 className="w-4 h-4 text-rose-700" />
                <span>Droit à l'Effacement Définitif (Art. 61 - Droit à l'Oubli)</span>
              </h4>
              <p className="text-xs text-rose-900/80 mt-1">
                La suppression de votre compte effacera de manière irréversible toutes vos données personnelles, vos modèles personnalisés et votre accès à SunuPost.
              </p>
            </div>

            {!showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 rounded-xl border border-rose-300 text-rose-800 hover:bg-rose-100 font-bold text-xs transition cursor-pointer"
              >
                Demander la suppression de mon compte
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-white border border-rose-300 space-y-3">
                <p className="text-xs font-bold text-rose-950">
                  Pour confirmer l'effacement définitif de toutes vos données, tapez le mot <span className="font-mono text-rose-700 font-black">SUPPRIMER</span> ci-dessous :
                </p>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={e => setDeleteConfirmText(e.target.value)}
                  placeholder="Tapez SUPPRIMER"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteConfirmText('');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs hover:bg-slate-50 font-bold cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={isDeleting || deleteConfirmText.trim().toUpperCase() !== 'SUPPRIMER'}
                    className="px-4 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-black transition cursor-pointer disabled:opacity-40 flex items-center gap-1.5"
                  >
                    {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Confirmer la suppression</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <p className="text-[11px] text-slate-600">
            DPO Référent : Mouhamadou Al Amine (mouhamadoualaminn@gmail.com)
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
          >
            Fermer
          </button>
        </footer>
      </div>
    </div>
  );
};
