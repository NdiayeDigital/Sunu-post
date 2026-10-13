import React from 'react';
import { X, Download, Share2, Sparkles, Check, Phone, MapPin } from 'lucide-react';
import { ContentIdea, BusinessProfile } from '../types';

interface VisualCardModalProps {
  idea: ContentIdea;
  profile: BusinessProfile | null;
  onClose: () => void;
  onTrackDownload: () => void;
}

export const VisualCardModal: React.FC<VisualCardModalProps> = ({
  idea,
  profile,
  onClose,
  onTrackDownload
}) => {
  const [copiedLink, setCopiedLink] = React.useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);

  const businessName = profile?.businessName || 'Commerce Local Sénégal';
  const location = profile?.neighborhood || 'Dakar, Sénégal';
  const phone = profile?.whatsappNumber || '+221 77 000 00 00';

  const handleDownload = () => {
    onTrackDownload();
    // Simulate image download feedback
    const element = document.createElement('a');
    const svgData = `
      <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#064e3b"/>
            <stop offset="100%" stop-color="#022c22"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#bg)"/>
        <rect x="40" y="40" width="720" height="720" rx="24" fill="#0f172a" stroke="#10b981" stroke-width="4"/>
        <text x="400" y="140" fill="#10b981" font-size="28" font-family="sans-serif" font-weight="bold" text-anchor="middle">🇸🇳 ${businessName.toUpperCase()}</text>
        <text x="400" y="240" fill="#ffffff" font-size="34" font-family="sans-serif" font-weight="bold" text-anchor="middle">${idea.title}</text>
        <text x="400" y="320" fill="#94a3b8" font-size="22" font-family="sans-serif" text-anchor="middle">${idea.objective}</text>
        <rect x="100" y="380" width="600" height="120" rx="16" fill="#047857"/>
        <text x="400" y="450" fill="#ffffff" font-size="26" font-family="sans-serif" font-weight="bold" text-anchor="middle">👉 ${idea.callToAction}</text>
        <text x="400" y="600" fill="#38bdf8" font-size="24" font-family="sans-serif" text-anchor="middle">WhatsApp : ${phone}</text>
        <text x="400" y="650" fill="#64748b" font-size="18" font-family="sans-serif" text-anchor="middle">${location}</text>
      </svg>
    `;
    const file = new Blob([svgData], { type: 'image/svg+xml' });
    element.href = URL.createObjectURL(file);
    element.download = `visuel-${idea.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.svg`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleShare = () => {
    const text = `🇸🇳 *${businessName}*\n\n${idea.body}\n\n👉 *${idea.callToAction}*\n📱 WhatsApp : ${phone}\n📍 ${location}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Modèle Visuel Recommandé</h3>
              <p className="text-xs text-slate-500">Prêt à poster sur statut WhatsApp, Instagram ou Facebook</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-4">
          {/* Visual Banner Preview Card */}
          <div
            ref={cardRef}
            className={`relative rounded-2xl p-6 bg-gradient-to-br ${
              idea.visualGradient || 'from-emerald-700 via-teal-900 to-slate-900'
            } border border-emerald-500/30 text-white shadow-xl overflow-hidden`}
          >
            {/* Background pattern decor */}
            <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/5 blur-xl pointer-events-none" />
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-[10px] font-bold text-emerald-300">
              {idea.visualTag || 'Sénégal Pro'}
            </div>

            {/* Header branding */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🇸🇳</span>
              <div>
                <div className="text-xs uppercase tracking-wider font-bold text-emerald-200">
                  {businessName}
                </div>
                <div className="text-[10px] text-slate-300 flex items-center gap-1">
                  <MapPin className="w-2.5 h-2.5" />
                  {location}
                </div>
              </div>
            </div>

            {/* Main Content Hook */}
            <div className="my-6">
              <h2 className="text-xl sm:text-2xl font-black leading-tight tracking-tight text-white drop-shadow-md">
                {idea.title}
              </h2>
              <p className="mt-2 text-xs text-emerald-100/90 font-medium line-clamp-3 leading-relaxed">
                {idea.body.substring(0, 140)}...
              </p>
            </div>

            {/* CTA Box */}
            <div className="mt-4 p-3 rounded-xl bg-black/40 backdrop-blur-md border border-white/15 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-300 font-medium uppercase tracking-wide">
                    Action Directe
                  </div>
                  <div className="text-xs font-bold text-white">
                    {idea.callToAction}
                  </div>
                </div>
              </div>
              <div className="text-[11px] font-bold text-emerald-300 bg-emerald-950/60 px-2 py-1 rounded-lg border border-emerald-500/30">
                {phone}
              </div>
            </div>
          </div>

          {/* Photo Suggestion Instructions */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
            <div className="font-semibold text-emerald-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Conseil photo smartphone :
            </div>
            <p className="text-slate-600 leading-relaxed">
              {idea.visualSuggestion}
            </p>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <button
            id="btn-close-visual"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Fermer
          </button>
          <button
            id="btn-share-whatsapp-visual"
            onClick={handleShare}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            Partager sur WhatsApp
          </button>
          <button
            id="btn-download-visual"
            onClick={handleDownload}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            Télécharger le visuel (.SVG)
          </button>
        </div>
      </div>
    </div>
  );
};
