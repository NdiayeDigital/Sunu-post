import React, { useState } from 'react';

interface LogoSPProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  className?: string;
  withText?: boolean;
  subtitle?: string;
  variant?: 'color' | 'mono' | 'blanc' | 'badge' | 'icon';
  customSrc?: string;
}

export const LogoSP: React.FC<LogoSPProps> = ({
  size = 'md',
  className = '',
  withText = false,
  subtitle,
  variant = 'color',
  customSrc
}) => {
  const [imageError, setImageError] = useState(false);

  const sizeClasses: Record<string, string> = {
    xs: 'w-6 h-6 max-w-6 max-h-6 text-[10px]',
    sm: 'w-8 h-8 max-w-8 max-h-8 text-xs',
    md: 'w-10 h-10 max-w-10 max-h-10 text-sm',
    lg: 'w-12 h-12 max-w-12 max-h-12 text-base',
    xl: 'w-16 h-16 max-w-16 max-h-16 text-xl'
  };

  const resolvedSizeClass =
    typeof size === 'string' && sizeClasses[size]
      ? sizeClasses[size]
      : 'w-6 h-6 max-w-6 max-h-6 text-[10px]';

  // Determine logo source based on variant
  let defaultSrc = '/SunuPoste_logo.png';
  if (variant === 'mono') {
    defaultSrc = '/SunuPost_logo_mono.png';
  } else if (variant === 'blanc') {
    defaultSrc = '/SunuPoste_logo_blanc.png';
  }

  const logoSrc = customSrc || defaultSrc;

  const isMono = variant === 'mono';
  const isBlanc = variant === 'blanc';

  const iconElement = (
    <div
      id="app-logo-sp"
      className={`relative inline-flex items-center justify-center shrink-0 select-none overflow-hidden transition-transform active:scale-95 ${resolvedSizeClass} ${
        isMono || isBlanc ? 'rounded-lg' : 'rounded-full'
      } ${className}`}
      title="SunuPost - Assistant Éditorial Sénégal"
    >
      {!imageError ? (
        <img
          src={logoSrc}
          alt="SunuPost - Logo officiel de l'assistant éditorial pour commerçants au Sénégal"
          className="w-full h-full max-w-full max-h-full object-contain pointer-events-none"
          onError={() => setImageError(true)}
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-700 to-amber-900 flex items-center justify-center text-white font-black text-xs border border-amber-500/30">
          SP
        </div>
      )}
    </div>
  );

  if (!withText) {
    return iconElement;
  }

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {iconElement}
      <div className="flex flex-col text-left">
        <div className="flex items-center gap-1.5">
          <span className="font-black text-slate-900 tracking-tight leading-none text-base sm:text-lg" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Sunu<span className="text-[#c85b28]">Post</span>
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-[#fef5f0] text-[#c85b28] border border-[#f4d4b8] uppercase tracking-wider font-mono inline-flex items-center gap-1">
            <span>SN</span>
            <span className="inline-flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#257947]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#f5b301]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#c85b28]" />
            </span>
          </span>
        </div>
        {subtitle && (
          <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 leading-tight">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

