import React, { useState, useRef } from 'react';
import {
  X,
  Download,
  Share2,
  Sparkles,
  Smartphone,
  Phone,
  MapPin,
  Tag,
  Palette,
  Camera,
  Check,
  Zap,
  Flame,
  Star,
  Copy,
  Layers,
  ArrowRight
} from 'lucide-react';
import { BusinessProfile, ProductItem } from '../types';

interface StatusStoryGeneratorModalProps {
  initialTitle?: string;
  initialObjective?: string;
  initialBody?: string;
  initialPrice?: string;
  initialBadge?: string;
  product?: ProductItem | null;
  profile: BusinessProfile | null;
  onClose: () => void;
  onTrackAction?: (action: string) => void;
}

const STORY_THEMES = [
  {
    id: 'emerald',
    name: 'Émeraude Dakar',
    bgGradient: 'from-emerald-700 via-teal-900 to-slate-950',
    accentColor: '#10b981',
    stickerBg: 'bg-emerald-500 text-slate-950',
    borderCol: 'border-emerald-500/40'
  },
  {
    id: 'sunset',
    name: 'Coucher de Soleil Teranga',
    bgGradient: 'from-amber-600 via-orange-800 to-slate-950',
    accentColor: '#f59e0b',
    stickerBg: 'bg-amber-400 text-slate-950',
    borderCol: 'border-amber-500/40'
  },
  {
    id: 'luxury_gold',
    name: 'Luxe Or & Noir',
    bgGradient: 'from-amber-700 via-stone-900 to-black',
    accentColor: '#fbbf24',
    stickerBg: 'bg-amber-300 text-stone-950',
    borderCol: 'border-amber-400/50'
  },
  {
    id: 'ocean_blue',
    name: 'Bleu Océan Almadies',
    bgGradient: 'from-sky-700 via-blue-900 to-slate-950',
    accentColor: '#38bdf8',
    stickerBg: 'bg-sky-400 text-slate-950',
    borderCol: 'border-sky-400/40'
  },
  {
    id: 'fuchsia_chic',
    name: 'Rose Fuchsia Chic',
    bgGradient: 'from-rose-700 via-purple-900 to-slate-950',
    accentColor: '#fb7185',
    stickerBg: 'bg-rose-400 text-slate-950',
    borderCol: 'border-rose-400/40'
  },
  {
    id: 'neon_dark',
    name: 'Néon Vendeur Pro',
    bgGradient: 'from-purple-800 via-slate-900 to-black',
    accentColor: '#a855f7',
    stickerBg: 'bg-purple-400 text-slate-950',
    borderCol: 'border-purple-400/40'
  }
];

const BADGE_PRESETS = [
  '🔥 NOUVEAUTÉ',
  '⚡ VENTE FLASH 24H',
  '✨ BEST-SELLER',
  '🇸🇳 100% SÉNÉGALAIS',
  '📦 STOCK LIMITÉ',
  '🛵 LIVRAISON DAKAR',
  '💥 OFFRE SPÉCIALE'
];

export const StatusStoryGeneratorModal: React.FC<StatusStoryGeneratorModalProps> = ({
  initialTitle,
  initialObjective,
  initialBody,
  initialPrice,
  initialBadge,
  product,
  profile,
  onClose,
  onTrackAction
}) => {
  const [headline, setHeadline] = useState(
    initialTitle || product?.name || 'Nouvelle Collection Exclusive'
  );
  const [tagline, setTagline] = useState(
    initialObjective || product?.description || 'Disponible dès maintenant en boutique et en livraison express.'
  );
  const [priceSticker, setPriceSticker] = useState(
    initialPrice || (product?.priceXof ? `${product.priceXof.toLocaleString('fr-FR')} FCFA` : '15 000 FCFA')
  );
  const [promoSticker, setPromoSticker] = useState(
    product?.promoPriceXof ? `Promo : ${product.promoPriceXof.toLocaleString('fr-FR')} FCFA` : 'Paiement Wave / OM'
  );
  const [selectedBadge, setSelectedBadge] = useState(
    initialBadge || product?.badgeTag || '🔥 NOUVEAUTÉ'
  );
  const [selectedTheme, setSelectedTheme] = useState(STORY_THEMES[0]);
  const [uploadedImage, setUploadedImage] = useState<string | null>(
    product?.photoUrl || null
  );
  const [isDownloading, setIsDownloading] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);

  const businessName = profile?.businessName || 'Boutique Partenaire SunuPost';
  const whatsappNumber = profile?.whatsappNumber || '+221 77 000 00 00';
  const location = profile?.neighborhood || 'Dakar, Sénégal';

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Export 9:16 High-Res Image (Canvas rendered SVG/PNG)
  const handleDownloadStory = () => {
    setIsDownloading(true);
    onTrackAction?.('DOWNLOAD_STORY_9_16');

    // Create high-res 1080x1920 SVG
    const svgWidth = 1080;
    const svgHeight = 1920;

    const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
        <defs>
          <linearGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#047857" />
            <stop offset="45%" stop-color="#064e3b" />
            <stop offset="100%" stop-color="#022c22" />
          </linearGradient>
          <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="0.6"/>
          </filter>
        </defs>

        <!-- Background 9:16 -->
        <rect width="${svgWidth}" height="${svgHeight}" fill="url(#bgGrad)"/>
        
        <!-- Frame Border -->
        <rect x="36" y="36" width="${svgWidth - 72}" height="${svgHeight - 72}" rx="32" fill="none" stroke="${selectedTheme.accentColor}" stroke-width="4" stroke-opacity="0.3"/>

        <!-- Top Header Status Bar -->
        <g id="topHeader">
          <rect x="70" y="80" width="940" height="90" rx="24" fill="#000000" fill-opacity="0.4"/>
          <text x="120" y="138" fill="#ffffff" font-size="34" font-weight="900" font-family="sans-serif">🇸🇳 ${businessName.toUpperCase()}</text>
          <text x="960" y="138" fill="${selectedTheme.accentColor}" font-size="28" font-weight="bold" text-anchor="end" font-family="sans-serif">📍 ${location}</text>
        </g>

        <!-- Top Badge Pill -->
        <g id="badgePill">
          <rect x="70" y="210" width="340" height="64" rx="32" fill="${selectedTheme.accentColor}"/>
          <text x="240" y="252" fill="#0f172a" font-size="28" font-weight="900" text-anchor="middle" font-family="sans-serif">${selectedBadge}</text>
        </g>

        <!-- Main Headline -->
        <g id="headlineGroup">
          <text x="70" y="360" fill="#ffffff" font-size="56" font-weight="900" font-family="sans-serif">${headline.substring(0, 36)}</text>
          <text x="70" y="430" fill="#a7f3d0" font-size="30" font-weight="500" font-family="sans-serif">${tagline.substring(0, 70)}</text>
        </g>

        <!-- Central Product Visual Frame -->
        <rect x="70" y="490" width="940" height="880" rx="36" fill="#0f172a" stroke="${selectedTheme.accentColor}" stroke-width="4" stroke-opacity="0.5"/>
        
        <!-- Inner Visual Placeholder / Art -->
        <circle cx="540" cy="930" r="280" fill="#047857" fill-opacity="0.2"/>
        <text x="540" y="910" fill="#ffffff" font-size="44" font-weight="bold" text-anchor="middle" font-family="sans-serif">📸 PRODUIT EXCLUSIF</text>
        <text x="540" y="970" fill="#a7f3d0" font-size="28" text-anchor="middle" font-family="sans-serif">Qualité Vérifiée • Prêt à être expédié</text>

        <!-- Floating Price Sticker Box -->
        <g id="priceSticker" filter="url(#cardShadow)">
          <rect x="620" y="1180" width="360" height="150" rx="28" fill="#fbbf24"/>
          <text x="800" y="1245" fill="#0f172a" font-size="24" font-weight="bold" text-anchor="middle" font-family="sans-serif">PRIX SPÉCIAL</text>
          <text x="800" y="1305" fill="#0f172a" font-size="44" font-weight="900" text-anchor="middle" font-family="sans-serif">${priceSticker}</text>
        </g>

        <!-- Bottom WhatsApp Order Action Bar -->
        <g id="bottomOrderBar">
          <rect x="70" y="1450" width="940" height="360" rx="36" fill="#000000" fill-opacity="0.75" stroke="#10b981" stroke-width="4"/>
          <circle cx="160" cy="1570" r="50" fill="#22c55e"/>
          <text x="160" y="1585" fill="#ffffff" font-size="46" font-weight="bold" text-anchor="middle" font-family="sans-serif">💬</text>
          <text x="240" y="1550" fill="#ffffff" font-size="38" font-weight="900" font-family="sans-serif">COMMANDER SUR WHATSAPP</text>
          <text x="240" y="1600" fill="#34d399" font-size="34" font-weight="bold" font-family="sans-serif">📱 ${whatsappNumber}</text>
          
          <line x1="120" y1="1650" x2="960" y2="1650" stroke="#334155" stroke-width="2"/>
          <text x="540" y="1710" fill="#e2e8f0" font-size="28" text-anchor="middle" font-family="sans-serif">💳 Paiement Wave direct • 🛵 Livraison rapide partout à Dakar</text>
          <text x="540" y="1760" fill="#94a3b8" font-size="22" text-anchor="middle" font-family="sans-serif">SunuPost 🇸🇳 Statut & Story WhatsApp / Instagram</text>
        </g>
      </svg>
    `;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `story-9-16-${businessName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setTimeout(() => setIsDownloading(false), 800);
  };

  // Direct Share via WhatsApp
  const handleShareWhatsApp = () => {
    onTrackAction?.('SHARE_STORY_WHATSAPP');
    const message = `🇸🇳 *${businessName.toUpperCase()}*\n\n🔥 *${headline}*\n${tagline}\n\n🏷️ *Prix :* ${priceSticker} (${promoSticker})\n\n👉 *Commander maintenant sur WhatsApp :*\n📱 ${whatsappNumber}\n📍 ${location}\n\n💳 _Paiement direct Wave & Livraison disponible !_`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  // Copy Full Text Template
  const handleCopyText = () => {
    const message = `🇸🇳 *${businessName.toUpperCase()}*\n\n🔥 *${headline}*\n${tagline}\n\n🏷️ *Prix :* ${priceSticker} (${promoSticker})\n\n👉 *Commander maintenant sur WhatsApp :*\n📱 ${whatsappNumber}\n📍 ${location}\n\n💳 _Paiement direct Wave !_`;
    navigator.clipboard.writeText(message);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full my-auto overflow-hidden shadow-2xl flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                  Studio Visuel Statut & Story (9:16)
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  1080 × 1920 HD
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Générez des visuels parfaits pour Statuts WhatsApp, Stories Instagram et TikTok
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio Workspace Layout */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: 9:16 Canvas Visual Live Preview (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="text-[11px] font-bold text-slate-500 mb-2 flex items-center gap-1.5 self-start">
              <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
              <span>Aperçu Réel Format Téléphone (9:16)</span>
            </div>

            {/* Simulated Phone Frame with 9:16 Aspect Ratio */}
            <div
              ref={previewCardRef}
              className={`relative w-full max-w-[280px] sm:max-w-[310px] aspect-[9/16] rounded-3xl p-4 bg-linear-to-b ${selectedTheme.bgGradient} text-white shadow-2xl border-4 ${selectedTheme.borderCol} flex flex-col justify-between overflow-hidden`}
            >
              {/* Top ambient decor */}
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />

              {/* Top Bar Header */}
              <div className="relative z-10 space-y-2">
                <div className="flex items-center justify-between bg-black/40 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/10">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs">🇸🇳</span>
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-white truncate">
                      {businessName}
                    </span>
                  </div>
                  <span className="text-[9px] text-emerald-300 font-semibold shrink-0">
                    {location}
                  </span>
                </div>

                {/* Badge Tag */}
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/90 text-slate-900 text-[10px] font-black shadow-sm">
                  {selectedBadge}
                </div>

                {/* Main Headline */}
                <h4 className="text-sm sm:text-base font-black leading-tight text-white drop-shadow-md">
                  {headline}
                </h4>
                <p className="text-[10px] text-emerald-100/90 line-clamp-2 leading-tight">
                  {tagline}
                </p>
              </div>

              {/* Central Visual Area (Uploaded Image or Gradient Showcase) */}
              <div className="relative z-10 my-auto w-full aspect-square rounded-2xl bg-black/40 border border-white/20 overflow-hidden flex items-center justify-center shadow-inner group">
                {uploadedImage ? (
                  <img
                    src={uploadedImage}
                    alt={`Aperçu photographique de la story : ${headline || 'votre produit commercial'}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-3 text-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mb-2">
                      <Camera className="w-6 h-6 text-emerald-300" />
                    </div>
                    <span className="text-xs font-bold text-white">Photo de votre produit</span>
                    <span className="text-[9px] text-slate-300 mt-0.5">Cliquez sur « Importer Photo »</span>
                  </div>
                )}

                {/* Price Sticker on corner */}
                <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs font-black shadow-lg border border-amber-300 flex flex-col items-end">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-slate-800">
                    Prix Direct
                  </span>
                  <span>{priceSticker}</span>
                </div>
              </div>

              {/* Bottom WhatsApp Direct Call To Action */}
              <div className="relative z-10 space-y-1.5 pt-2">
                <div className="p-2.5 rounded-xl bg-black/60 backdrop-blur-md border border-emerald-500/40 text-center space-y-1">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-black text-white">
                    <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                      <Phone className="w-2.5 h-2.5 text-slate-950" />
                    </div>
                    <span>Commander sur WhatsApp</span>
                  </div>
                  <div className="text-[11px] font-bold text-emerald-300 bg-emerald-950/80 py-0.5 px-2 rounded-lg inline-block">
                    {whatsappNumber}
                  </div>
                </div>

                <div className="text-[9px] text-center text-slate-300 font-medium">
                  💳 Wave & OM acceptés • 🛵 Livraison rapide
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Customization Controls (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* 1. Photo & Import */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-emerald-600" />
                  <span>1. Photo du produit ou service</span>
                </label>
                {uploadedImage && (
                  <button
                    onClick={() => setUploadedImage(null)}
                    className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    Supprimer photo
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:border-emerald-500 text-xs font-bold text-slate-700 hover:text-emerald-700 shadow-xs transition cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-emerald-600" />
                  <span>{uploadedImage ? 'Changer la photo' : 'Importer photo de votre téléphone'}</span>
                </button>
              </div>
            </div>

            {/* 2. Text Content & Stickers */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-emerald-600" />
                <span>2. Textes & Stickers commerciaux</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Titre accrocheur
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={e => setHeadline(e.target.value)}
                    placeholder="Ex: Robe Bazin Brodé Royal"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Prix affiché
                  </label>
                  <input
                    type="text"
                    value={priceSticker}
                    onChange={e => setPriceSticker(e.target.value)}
                    placeholder="Ex: 15 000 FCFA"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden font-bold text-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Description courte / Avantage client
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={e => setTagline(e.target.value)}
                  placeholder="Ex: Disponible en plusieurs tailles, livraison gratuite Dakar"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 outline-hidden"
                />
              </div>

              {/* Badge Selection */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                  Badge promotionnel :
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {BADGE_PRESETS.map(badge => (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => setSelectedBadge(badge)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition border cursor-pointer ${
                        selectedBadge === badge
                          ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {badge}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Color Theme Selector */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-emerald-600" />
                <span>3. Ambiance & Thème de couleur</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {STORY_THEMES.map(theme => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedTheme(theme)}
                    className={`flex items-center gap-2 p-2 rounded-xl text-left text-xs font-semibold transition border cursor-pointer ${
                      selectedTheme.id === theme.id
                        ? 'bg-white border-emerald-600 shadow-sm text-emerald-950 ring-2 ring-emerald-500/30'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-linear-to-br ${theme.bgGradient} shrink-0 border border-white/20`}
                    />
                    <span className="text-[11px] truncate">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <button
            onClick={handleCopyText}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 transition cursor-pointer"
          >
            {copiedText ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Texte copié !</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" />
                <span>Copier le texte de la Story</span>
              </>
            )}
          </button>

          <div className="w-full sm:w-auto flex items-center gap-2.5">
            <button
              onClick={handleDownloadStory}
              disabled={isDownloading}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Téléchargement...' : 'Télécharger Visuel 9:16'}</span>
            </button>

            <button
              onClick={handleShareWhatsApp}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-700/20 transition cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Partager sur Statut WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
