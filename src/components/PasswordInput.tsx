import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  showIcon?: boolean;
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(({
  label,
  error,
  helperText,
  showIcon = true,
  className = '',
  id,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || (label ? `pwd-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={inputId} className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            {label} {props.required && <span className="text-rose-500">*</span>}
          </label>
        </div>
      )}

      <div className="relative flex items-center">
        {showIcon && (
          <div className="absolute left-3 text-slate-400 pointer-events-none flex items-center">
            <Lock className="w-4 h-4" />
          </div>
        )}

        <input
          {...props}
          ref={ref}
          id={inputId}
          type={showPassword ? 'text' : 'password'}
          className={`w-full ${showIcon ? 'pl-9' : 'pl-3.5'} pr-10 py-2.5 rounded-xl border text-xs sm:text-sm transition-all focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden font-medium ${
            error
              ? 'border-rose-300 bg-rose-50/40 text-rose-900 focus:ring-rose-500'
              : 'border-slate-300 bg-white text-slate-900 hover:border-slate-400'
          } ${className}`}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          tabIndex={-1}
          aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {showPassword ? (
            <EyeOff className="w-4 h-4 text-slate-600" />
          ) : (
            <Eye className="w-4 h-4 text-slate-400" />
          )}
        </button>
      </div>

      {helperText && !error && (
        <p className="text-[11px] text-slate-500 font-normal">{helperText}</p>
      )}

      {error && (
        <p className="text-[11px] text-rose-600 font-semibold">{error}</p>
      )}
    </div>
  );
});

PasswordInput.displayName = 'PasswordInput';
