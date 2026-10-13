import React, { useState } from 'react';
import {
  X,
  Play,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Volume2,
  VolumeX,
  Maximize,
  HelpCircle,
  Clock
} from 'lucide-react';

interface VideoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueToRegister?: () => void;
  videoUrl?: string;
  autoPlay?: boolean;
}

export const VideoGuideModal: React.FC<VideoGuideModalProps> = ({
  isOpen,
  onClose,
  onContinueToRegister,
  videoUrl = 'https://assets.mixkit.co/videos/preview/mixkit-african-woman-smiling-at-her-clothing-store-42544-large.mp4',
  autoPlay = true
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [isMuted, setIsMuted] = useState<boolean>(true); // default muted for browser autoplay policy
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleStartRegister = () => {
    onClose();
    if (onContinueToRegister) {
      onContinueToRegister();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto text-white flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-slate-950 px-2 py-0.5 rounded-full font-sans">
                  Guide Motion Design
                </span>
                <span className="text-[11px] text-slate-400 font-medium">1 minute pour comprendre</span>
              </div>
              <h3 className="font-black text-sm sm:text-base text-white tracking-tight">
                Comment SunuPost booste vos ventes WhatsApp
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            aria-label="Fermer la vidéo"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player 16:9 Viewport */}
        <div className="relative w-full aspect-video bg-black overflow-hidden group flex items-center justify-center">
          <video
            src={videoUrl}
            autoPlay={autoPlay}
            muted={isMuted}
            controls={true}
            playsInline={true}
            className="w-full h-full object-cover"
            onPlay={() => {
              setIsPlaying(true);
              setHasStarted(true);
            }}
            onPause={() => setIsPlaying(false)}
          />

          {/* Quick Sound Toggle overlay */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMuted(prev => !prev)}
              className="px-2.5 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-xs text-white text-xs font-bold transition flex items-center gap-1.5 border border-white/10 cursor-pointer shadow-md"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-amber-400" />
                  <span>Activer le son</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Son activé</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 3 Step Explainer Highlights */}
        <div className="p-4 sm:p-5 space-y-4 bg-slate-900 border-t border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-1">
              <div className="text-[10px] font-black uppercase text-amber-400">1. Votre Secteur</div>
              <p className="text-xs text-slate-200 font-bold leading-tight">
                E-commerce, Mode, Resto ou Beauté
              </p>
              <p className="text-[11px] text-slate-400 leading-snug">
                Idées de vente sur-mesure adaptées à votre activité.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-1">
              <div className="text-[10px] font-black uppercase text-emerald-400">2. Heures de Pointe</div>
              <p className="text-xs text-slate-200 font-bold leading-tight">
                Rappels réveil & déjeuner (GMT)
              </p>
              <p className="text-[11px] text-slate-400 leading-snug">
                Recevez le bon post au moment où vos clients achètent.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-1">
              <div className="text-[10px] font-black uppercase text-blue-400">3. Copier & Vendre</div>
              <p className="text-xs text-slate-200 font-bold leading-tight">
                1 clic vers WhatsApp & TikTok
              </p>
              <p className="text-[11px] text-slate-400 leading-snug">
                Textes accrocheurs, arguments et prix en FCFA prêts.
              </p>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[11px] text-slate-400 text-center sm:text-left">
              🚀 <strong>7 jours d'essai gratuit</strong> offerts • Sans engagement de carte bancaire
            </p>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs transition cursor-pointer"
              >
                Passer la vidéo
              </button>

              <button
                type="button"
                onClick={handleStartRegister}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                <span>Commencer l'inscription</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
