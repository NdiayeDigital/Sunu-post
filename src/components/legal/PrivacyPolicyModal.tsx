import React from 'react';
import { X, ShieldCheck, Lock, CheckCircle2, UserCheck, Trash2, Download, AlertCircle, FileText, Phone, Mail, MapPin } from 'lucide-react';
import { LogoSP } from '../LogoSP';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenExportModal?: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
  onOpenExportModal
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <LogoSP size="md" variant="color" />
            <div>
              <div className="flex items-center gap-2">
                <h2 id="privacy-policy-title" className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Politique de Confidentialité & Protection des Données
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                  Loi 2008-12 Sénégal
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Conforme aux exigences de la CDP (Commission de Protection des Données Personnelles du Sénégal)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
            aria-label="Fermer la politique de confidentialité"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {/* Badge officiel de conformité CDP Sénégal */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-bold text-xs sm:text-sm text-emerald-900">
                Engagement de Conformité Légale au Sénégal
              </h3>
              <p className="text-xs text-emerald-900/90 leading-relaxed">
                SunuPost respecte strictement les dispositions de la <strong>Loi sénégalaise n° 2008-12 du 25 janvier 2008</strong> portant sur la protection des données à caractère personnel, sous la supervision de la <strong>CDP (Commission de Protection des Données Personnelles)</strong>. Nous n'exploitons et ne revendons jamais vos données à des tiers.
              </p>
            </div>
          </div>

          {/* Section 1 : Responsable du Traitement */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <span>1. Responsable du Traitement & Délégué aux Données (DPO)</span>
            </h3>
            <p>
              Le responsable du traitement des données à caractère personnel collectées sur la plateforme SunuPost est :
            </p>
            <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-800 space-y-1">
              <p><strong>Entité éditrice :</strong> SunuPost Sénégal (Plateforme d'assistance éditoriale et commerciale)</p>
              <p><strong>Directeur de la publication & DPO référent :</strong> Mouhamadou Al Amine</p>
              <p><strong>Siège opérationnel :</strong> Dakar, République du Sénégal</p>
              <p><strong>Email de contact direct pour vos données :</strong> <a href="mailto:mouhamadoualaminn@gmail.com" className="text-emerald-700 font-bold underline">mouhamadoualaminn@gmail.com</a></p>
              <p><strong>Ligne d'assistance WhatsApp :</strong> +221 77 606 45 96</p>
            </div>
          </section>

          {/* Section 2 : Principe de Minimisation des Données */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-700" />
              <span>2. Principe de Minimisation : Quelles données collectons-nous ?</span>
            </h3>
            <p>
              Conformément à l'article 33 de la Loi 2008-12, SunuPost applique un principe strict de <strong>minimisation des données</strong>. Nous ne collectons que les données strictement indispensables au fonctionnement de notre service :
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-700">
              <li><strong>Données d'identification :</strong> Nom, prénom, adresse e-mail, numéro de téléphone (obligatoire pour la vérification OTP et le support).</li>
              <li><strong>Données relatives à l'activité commerciale :</strong> Nom de votre enseigne, secteur d'activité (mode, cosmétique, restauration, etc.), quartier ou ville au Sénégal, numéro WhatsApp commercial public, description courte de vos produits.</li>
              <li><strong>Données techniques & de session :</strong> Identifiant de session chiffré, adresse IP temporaire (uniquement pour la prévention des attaques par force brute via rate-limiting durant 15 minutes, sans géolocalisation permanente), statut de connexion.</li>
              <li><strong>Données de transaction :</strong> Référence de paiement SASPay ou Wave, montant, statut de validation par l'administrateur. <em>Important : SunuPost ne stocke aucun numéro de carte bancaire ni code secret Mobile Money.</em></li>
            </ul>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span><strong>Données que nous ne collectons JAMAIS :</strong> Nous ne demandons aucun accès à votre microphone, caméra, contacts personnels, ni historique de navigation extérieur.</span>
            </div>
          </section>

          {/* Section 3 : Finalités du Traitement */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>3. Pour quelles finalités vos données sont-elles traitées ?</span>
            </h3>
            <p>Vos données sont traitées pour des objectifs précis, légitimes et transparents :</p>
            <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
              <li>Générer et vous distribuer chaque semaine des suggestions de textes, visuels et accroches commerciales adaptées à votre quartier et à vos produits.</li>
              <li>Personnaliser automatiquement vos publications avec votre numéro WhatsApp et le nom de votre boutique.</li>
              <li>Gérer votre abonnement (Période d'essai de 7 jours, Pack Mensuel Pro ou Pack Annuel VIP) et émettre vos reçus officiels de paiement.</li>
              <li>Vous alerter sur les temps forts commerciaux sénégalais (Tabaski, Korité, fins de mois, rentrée, Magal).</li>
              <li>Sécuriser votre compte contre les tentatives d'accès non autorisées.</li>
            </ol>
          </section>

          {/* Section 4 : Durée de Conservation */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>4. Durée de Conservation de vos Données</span>
            </h3>
            <p>
              Vos données sont conservées pendant toute la durée active de votre compte commerçant. En cas de non-renouvellement de l'abonnement ou de désactivation, vos données sont conservées pendant un délai maximal de <strong>douze (12) mois</strong> à des fins probatoires et comptables, avant purge définitive. Vous pouvez à tout moment demander leur suppression immédiate.
            </p>
          </section>

          {/* Section 5 : Vos Droits selon la Loi 2008-12 (Articles 58 à 62) */}
          <section className="space-y-3">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>5. Vos Droits Fondamentaux (Loi CDP Sénégal)</span>
            </h3>
            <p>
              En tant que citoyen et utilisateur de SunuPost au Sénégal, vous disposez des droits inaliénables suivants :
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <h4 className="font-bold text-xs text-slate-900">Droit d'accès & Portabilité (Art. 58)</h4>
                <p className="text-[11px] text-slate-600 mt-1">
                  Vous pouvez à tout moment télécharger une copie intégrale de vos données stockées au format lisible JSON.
                </p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <h4 className="font-bold text-xs text-slate-900">Droit de Rectification (Art. 60)</h4>
                <p className="text-[11px] text-slate-600 mt-1">
                  Vous pouvez modifier instantanément vos informations (nom, téléphone WhatsApp, quartier) dans l'onglet Profil.
                </p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <h4 className="font-bold text-xs text-slate-900">Droit à l'Effacement / Oubli (Art. 61)</h4>
                <p className="text-[11px] text-slate-600 mt-1">
                  Vous pouvez demander la suppression irréversible de votre compte et de toutes vos données personnelles associées.
                </p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                <h4 className="font-bold text-xs text-slate-900">Droit d'Opposition (Art. 62)</h4>
                <p className="text-[11px] text-slate-600 mt-1">
                  Vous pouvez refuser toute communication promotionnelle ou désactiver les notifications push et rappels hebdomadaires.
                </p>
              </div>
            </div>
          </section>

          {/* Section 6 : Sécurité des Données */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-700" />
              <span>6. Mesures de Sécurité & Chiffrement</span>
            </h3>
            <p>
              SunuPost met en œuvre des mesures techniques et organisationnelles conformes aux standards de l'art :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
              <li>Chiffrement de toutes les communications en transit via le protocole sécurisé <strong>HTTPS / TLS 1.3</strong>.</li>
              <li>Hachage cryptographique des mots de passe utilisant l'algorithme <strong>PBKDF2 avec sel unique de 16 octets</strong> (aucun mot de passe n'est stocké en clair).</li>
              <li>Jetons d'authentification protégés par signature HMAC-SHA256 à durée de vie limitée.</li>
              <li>Hébergement dans une infrastructure sécurisée avec sauvegardes régulières et pare-feu applicatif.</li>
            </ul>
          </section>

          {/* Section 7 : Contact de l'Autorité de Contrôle (CDP Sénégal) */}
          <section className="space-y-2">
            <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-700" />
              <span>7. Recours auprès de la Commission des Données Personnelles (CDP)</span>
            </h3>
            <p>
              Si vous estimez après nous avoir contactés que vos droits ne sont pas respectés, vous pouvez saisir l'autorité nationale de régulation du Sénégal :
            </p>
            <div className="p-3 rounded-xl bg-slate-100 text-xs text-slate-700 space-y-1">
              <p><strong>Commission de Protection des Données Personnelles (CDP Sénégal)</strong></p>
              <p>Boulevard Djily Mbaye x Rue Macodou Ndiaye, Immeuble Yoro Lamine, 3ème étage, Dakar, Sénégal</p>
              <p>Site web officiel : <a href="https://www.cdp.sn" target="_blank" rel="noopener noreferrer" className="text-emerald-700 font-bold underline">www.cdp.sn</a></p>
            </div>
          </section>
        </div>

        {/* Footer with Actions */}
        <footer className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate-600 text-center sm:text-left">
            Dernière mise à jour : 19 septembre 2026 • Réf : POL-PRIV-SN-2026-v2
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onOpenExportModal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenExportModal();
                }}
                className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Gérer / Exporter mes données</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
            >
              J'ai compris
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
