import React from 'react';
import { ShieldAlert, MessageCircle, LogOut, Phone } from 'lucide-react';
import { User } from '../../types';
import { LogoSP } from '../LogoSP';

interface SuspendedAccountScreenProps {
  currentUser: User;
  onLogout: () => void;
}

export const SuspendedAccountScreen: React.FC<SuspendedAccountScreenProps> = ({
  currentUser,
  onLogout
}) => {
  const whatsappNumber = '221776064596';
  const whatsappMessage = encodeURIComponent(
    `Bonjour SunuPost, je vous contacte concernant mon compte (${currentUser.name} - ${currentUser.phone || currentUser.email}) qui est actuellement suspendu. Pourriez-vous m'aider à le réactiver ?`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between selection:bg-amber-500 selection:text-slate-950 px-4 py-8">
      {/* Top Header */}
      <header className="w-full max-w-xl mx-auto flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <LogoSP size="sm" />
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">SunuPost</h1>
            <p className="text-[11px] text-slate-400">Assistant Commercial WhatsApp</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-900"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Déconnexion</span>
        </button>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-md mx-auto my-auto py-8">
        <div className="bg-slate-900/90 border border-rose-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto shadow-inner">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Compte Temporairement Suspendu
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Bonjour <strong className="text-white">{currentUser.name}</strong>, votre accès à la plateforme est actuellement suspendu par l'administration SunuPost.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-left text-xs text-slate-300 space-y-2">
            <p className="font-semibold text-rose-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Motifs fréquents de suspension :
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
              <li>Période d'essai terminée sans renouvellement de formule</li>
              <li>Paiement en attente de régularisation ou de confirmation</li>
              <li>Vérification administrative des informations commerciales</li>
            </ul>
          </div>

          <div className="space-y-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-bold text-sm shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2.5 transition cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Contacter le Support WhatsApp</span>
            </a>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-1">
              <Phone className="w-3.5 h-3.5 text-slate-500" />
              <span>Support direct : <strong>+221 77 606 45 96</strong> (Dakar, Sénégal)</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-xl mx-auto text-center text-[11px] text-slate-500 pt-4 border-t border-slate-900">
        SunuPost &copy; 2026 • Plateforme d'accélération commerciale pour entrepreneurs sénégalais
      </footer>
    </div>
  );
};
