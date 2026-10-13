import React from 'react';
import { X, Building2, User, Phone, Mail, MapPin, Server, ShieldCheck, FileCheck } from 'lucide-react';
import { LogoSP } from '../LogoSP';

interface LegalNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LegalNoticeModal: React.FC<LegalNoticeModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-notice-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <LogoSP size="md" variant="color" />
            <div>
              <div className="flex items-center gap-2">
                <h2 id="legal-notice-title" className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Mentions Légales & Identification
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-900 border border-emerald-300">
                  Loi 2008-08 Sénégal
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Informations légales obligatoires régissant la plateforme SunuPost
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
            aria-label="Fermer les mentions légales"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-700" />
              <span>1. Éditeur de la Plateforme</span>
            </h3>
            <div className="text-xs text-slate-700 space-y-1">
              <p><strong>Dénomination du service :</strong> SunuPost (Assistant Éditorial & Commercial pour Vendeurs)</p>
              <p><strong>Pays d'établissement :</strong> République du Sénégal</p>
              <p><strong>Siège opérationnel :</strong> Dakar, Région de Dakar, Sénégal</p>
              <p><strong>Directeur de la publication :</strong> Mouhamadou Al Amine</p>
              <p><strong>Email de contact :</strong> <a href="mailto:mouhamadoualaminn@gmail.com" className="text-emerald-700 font-bold underline">mouhamadoualaminn@gmail.com</a></p>
              <p><strong>Téléphone / WhatsApp officiel :</strong> +221 77 606 45 96</p>
            </div>
          </section>

          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-700" />
              <span>2. Hébergement & Infrastructure</span>
            </h3>
            <div className="text-xs text-slate-700 space-y-1">
              <p><strong>Hébergeur d'infrastructure :</strong> Cloud Run Container Infrastructure & Firebase Cloud Platform</p>
              <p><strong>Sécurité des échanges :</strong> Protocole HTTPS / Certificat SSL TLS 1.3 certifié</p>
              <p><strong>Disponibilité de service :</strong> Surveillance 24/7 avec réplication de base de données sécurisée</p>
            </div>
          </section>

          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>3. Réglementation sur la Protection des Données (CDP)</span>
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              La plateforme est conçue en conformité avec les dispositions de la <strong>Loi sénégalaise n° 2008-12 du 25 janvier 2008</strong> relative à la protection des données à caractère personnel. Les utilisateurs disposent d'un droit permanent d'accès, d'opposition, de rectification et de suppression de leurs données auprès du responsable de traitement.
            </p>
          </section>

          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-700" />
              <span>4. Propriété Intellectuelle</span>
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Tous les éléments constitutifs du site (charte graphique, logo SP, arborescence, algorithmes, compilations éditoriales Al Amin Ecom) sont protégés par le droit de la propriété intellectuelle au Sénégal et dans l'espace OAPI (Organisation Africaine de la Propriété Intellectuelle). Toute reproduction intégrale ou partielle non autorisée est constitutive de contrefaçon.
            </p>
          </section>
        </div>

        {/* Footer */}
        <footer className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <p className="text-[11px] text-slate-600">
            Dakar, Sénégal • 2026
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
          >
            Fermer
          </button>
        </footer>
      </div>
    </div>
  );
};
