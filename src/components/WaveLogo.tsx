import React from 'react';

export const WAVE_PAYMENT_URL = 'https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/';
export const WAVE_CLICKABLE_NOTICE = 'Ajoutez cet expéditeur à vos contacts pour rendre le lien cliquable.';

interface WaveLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  variant?: 'badge' | 'icon' | 'full';
  className?: string;
}

/**
 * Official Wave Sénégal Penguin Logo
 * Brand Color: Wave Cyan (#1DC3F4)
 * Authentic Penguin: Black head & wings, white belly, orange beak (#F59E0B) and orange feet
 */
export const WaveLogo: React.FC<WaveLogoProps> = ({
  size = 'md',
  variant = 'badge',
  className = ''
}) => {
  const sizeMap = {
    xs: 18,
    sm: 24,
    md: 32,
    lg: 40,
    xl: 48
  };

  const pixelSize = typeof size === 'number' ? size : sizeMap[size] || 32;

  // The official Wave Senegal Penguin Graphic matching the authentic Wave mascot with waving arm
  const PenguinGraphic = () => (
    <svg
      viewBox="0 0 512 512"
      width={pixelSize}
      height={pixelSize}
      className="shrink-0 select-none drop-shadow-xs"
      style={{ width: pixelSize, height: pixelSize }}
      role="img"
      aria-label="Logo officiel Wave Sénégal"
    >
      {/* Wave Squircle Background */}
      <rect width="512" height="512" rx="120" ry="120" fill="#1DC4FF" />

      {/* Mascot Penguin */}
      <g id="wave-penguin-mascot">
        {/* Orange Feet */}
        <ellipse cx="222" cy="436" rx="36" ry="20" fill="#FF7A00" transform="rotate(-6 222 436)" />
        <ellipse cx="306" cy="436" rx="36" ry="20" fill="#FF7A00" transform="rotate(6 306 436)" />

        {/* Black Penguin Body with Iconic Waving Left Flipper */}
        <path
          d="M 268 106
             C 230 106 218 144 218 184
             C 218 206 210 226 198 244
             C 178 226 160 196 150 170
             C 142 150 126 154 122 172
             C 114 200 126 244 148 280
             C 168 312 188 322 188 348
             C 186 384 196 414 214 426
             C 230 436 294 436 316 426
             C 336 412 346 380 344 344
             C 342 308 348 260 344 222
             C 340 184 330 144 306 122
             C 296 112 282 106 268 106 Z"
          fill="#090B0E"
        />

        {/* White Belly */}
        <ellipse cx="270" cy="320" rx="54" ry="82" fill="#FFFFFF" />

        {/* Pure White Eyes */}
        <circle cx="246" cy="156" r="9.5" fill="#FFFFFF" />
        <circle cx="288" cy="156" r="9.5" fill="#FFFFFF" />

        {/* Vibrant Orange Beak */}
        <path
          d="M 244 174 
             C 244 167 255 163 267 163 
             C 279 163 290 167 290 174 
             C 290 185 279 194 267 194 
             C 255 194 244 185 244 174 Z"
          fill="#FF7A00"
        />
      </g>
    </svg>
  );

  if (variant === 'icon' || variant === 'badge') {
    return (
      <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <PenguinGraphic />
      </div>
    );
  }

  // Full variant: Penguin + official "wave" lowercase typography
  return (
    <div className={`inline-flex items-center gap-2 select-none shrink-0 ${className}`}>
      <PenguinGraphic />
      <div className="flex flex-col justify-center leading-none">
        <span className="font-extrabold tracking-tight text-slate-900 text-[15px] lowercase font-sans">
          wave
        </span>
        <span className="text-[9px] font-bold text-[#1DC4FF] tracking-widest uppercase">
          Sénégal
        </span>
      </div>
    </div>
  );
};

interface WavePayButtonProps {
  amount?: number;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  id?: string;
  showNotice?: boolean;
}

/**
 * Reusable Official Wave Senegal Payment Button
 * Uses the exact URL: https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/
 * Displays the exact Wave Senegal logo
 * Displays the notice: "Ajoutez cet expéditeur à vos contacts pour rendre le lien cliquable."
 */
export const WavePayButton: React.FC<WavePayButtonProps> = ({
  amount,
  label,
  className = '',
  size = 'md',
  id = 'btn-wave-pay-senegal',
  showNotice = true
}) => {
  const paddingSize = size === 'sm' ? 'py-2 px-3 text-xs' : size === 'lg' ? 'py-3.5 px-6 text-sm sm:text-base' : 'py-2.5 px-4 text-xs sm:text-sm';
  const logoSize = size === 'sm' ? 22 : size === 'lg' ? 32 : 26;

  const defaultLabel = amount
    ? `Payer ${amount.toLocaleString('fr-FR')} FCFA sur Wave`
    : 'Payer avec Wave Sénégal';

  return (
    <div className="w-full space-y-2">
      <a
        id={id}
        href={WAVE_PAYMENT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`w-full ${paddingSize} rounded-xl bg-[#1DC4FF] hover:bg-[#12bbf7] active:bg-[#0bb2ee] text-white font-black flex items-center justify-center gap-2.5 shadow-md shadow-[#1DC4FF]/25 transition-all transform hover:-translate-y-0.5 cursor-pointer ${className}`}
      >
        <WaveLogo size={logoSize} variant="badge" />
        <span className="truncate">{label || defaultLabel}</span>
      </a>

      {showNotice && (
        <p className="text-[11px] text-sky-800 bg-sky-50 border border-sky-200/80 rounded-lg py-1 px-2.5 flex items-center gap-1.5 leading-tight">
          <span className="text-sky-600 font-bold shrink-0">💡 Note :</span>
          <span>{WAVE_CLICKABLE_NOTICE}</span>
        </p>
      )}
    </div>
  );
};
