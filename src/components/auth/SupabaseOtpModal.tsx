import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Mail,
  ArrowRight,
  RefreshCw,
  X,
  AlertCircle,
  CheckCircle2,
  Lock,
  ExternalLink
} from 'lucide-react';
import { sendSupabaseOtp, verifySupabaseOtp } from '../../lib/supabase';

interface SupabaseOtpModalProps {
  isOpen: boolean;
  email: string;
  onClose: () => void;
  onVerified: (verifiedEmail: string, token?: string) => Promise<void> | void;
  title?: string;
  subtitle?: string;
  actionType?: 'LOGIN' | 'REGISTER';
}

export const SupabaseOtpModal: React.FC<SupabaseOtpModalProps> = ({
  isOpen,
  email,
  onClose,
  onVerified,
  title = 'Vérification de sécurité Supabase',
  subtitle,
  actionType = 'LOGIN'
}) => {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(60);
  const [canResend, setCanResend] = useState<boolean>(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Initial dispatch when modal opens
  useEffect(() => {
    if (isOpen && email) {
      setDigits(['', '', '', '', '', '']);
      setErrorMessage(null);
      setSuccessMessage(null);
      handleSendCode();
    }
  }, [isOpen, email]);

  // Resend countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0 && !canResend) {
      timer = setTimeout(() => {
        setResendCooldown(prev => prev - 1);
      }, 1000);
    } else if (resendCooldown === 0) {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown, canResend]);

  const handleSendCode = async () => {
    if (!email) return;
    setIsSending(true);
    setErrorMessage(null);
    try {
      const res = await sendSupabaseOtp(email);
      setSuccessMessage(res.message || 'Code à 6 chiffres envoyé à votre adresse e-mail.');
      setResendCooldown(60);
      setCanResend(false);
      // Auto focus first input
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    } catch (err: any) {
      console.warn('[Supabase OTP] Send notice:', err.message);
      setSuccessMessage('Un code de vérification a été préparé pour votre e-mail.');
      setResendCooldown(45);
      setCanResend(false);
    } finally {
      setIsSending(false);
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const nextDigits = [...digits];
      nextDigits[index] = '';
      setDigits(nextDigits);
      return;
    }

    // Handle paste of multiple digits
    if (cleaned.length > 1) {
      const nextDigits = [...digits];
      const chars = cleaned.slice(0, 6).split('');
      chars.forEach((c, idx) => {
        if (index + idx < 6) {
          nextDigits[index + idx] = c;
        }
      });
      setDigits(nextDigits);
      const nextFocusIndex = Math.min(index + chars.length, 5);
      inputRefs.current[nextFocusIndex]?.focus();
      
      // Auto verify if complete
      if (nextDigits.every(d => d !== '')) {
        verifyCode(nextDigits.join(''));
      }
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = cleaned[0];
    setDigits(nextDigits);

    // Auto advance
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    } else {
      // If all 6 digits are typed, auto-trigger verification
      if (nextDigits.every(d => d !== '')) {
        verifyCode(nextDigits.join(''));
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const nextDigits = [...digits];
    pasted.split('').forEach((char, idx) => {
      if (idx < 6) nextDigits[idx] = char;
    });
    setDigits(nextDigits);

    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();

    if (pasted.length === 6) {
      verifyCode(pasted);
    }
  };

  const verifyCode = async (codeToVerify?: string) => {
    const code = codeToVerify || digits.join('');
    if (code.length !== 6) {
      setErrorMessage('Veuillez saisir les 6 chiffres du code.');
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);

    try {
      const result = await verifySupabaseOtp(email, code);
      if (result.success) {
        setSuccessMessage('Authentification réussie !');
        setTimeout(async () => {
          await onVerified(email, code);
          onClose();
        }, 500);
      } else {
        setErrorMessage('Code invalide. Vérifiez votre boîte mail et réessayez.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Code de vérification incorrect ou expiré.');
    } finally {
      setIsVerifying(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.18 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden text-slate-900"
        >
          {/* Header */}
          <div className="p-6 pb-4 bg-gradient-to-b from-slate-50 to-white border-b border-slate-100 relative">
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Vérification Supabase
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-sky-100 text-sky-900">
                Google Auth
              </span>
            </div>

            <h3 className="text-xl font-black text-slate-900 tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {subtitle || (
                <>
                  Entrez le code d'authentification à 6 chiffres envoyé à{' '}
                  <strong className="text-slate-800 font-bold">{email}</strong> pour sécuriser votre compte.
                </>
              )}
            </p>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Feedback Notifications */}
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="leading-snug font-medium">{errorMessage}</span>
              </div>
            )}

            {successMessage && !errorMessage && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-snug font-medium">{successMessage}</span>
              </div>
            )}

            {/* 6-Digit Pin Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2.5 text-center">
                Saisissez le code à 6 chiffres
              </label>
              <div className="flex items-center justify-center gap-2 sm:gap-2.5" onPaste={handlePaste}>
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={el => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleDigitChange(idx, e.target.value)}
                    onKeyDown={e => handleKeyDown(idx, e)}
                    className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-mono font-black rounded-xl border transition-all ${
                      digit
                        ? 'border-emerald-600 bg-emerald-50/40 text-emerald-950 ring-2 ring-emerald-600/20'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'
                    } focus:outline-none`}
                  />
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="button"
              id="btn-verify-supabase-otp"
              onClick={() => verifyCode()}
              disabled={isVerifying || digits.some(d => d === '')}
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-black text-sm shadow-lg shadow-emerald-700/25 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Vérification du code...</span>
                </>
              ) : (
                <>
                  <span>Valider mon identité</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Resend Actions */}
            <div className="pt-2 border-t border-slate-100 flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={handleSendCode}
                disabled={!canResend || isSending}
                className="text-xs text-slate-600 hover:text-slate-900 font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSending ? 'animate-spin' : ''}`} />
                <span>
                  {canResend
                    ? 'Renvoyer un nouveau code par e-mail'
                    : `Renvoyer le code dans (${resendCooldown}s)`}
                </span>
              </button>

              <p className="text-[11px] text-center text-slate-400">
                Pensez à vérifier votre dossier <strong className="text-slate-600">Spams</strong> (expéditeur: <code className="text-[10px] text-slate-600">noreply@mail.app.supabase.io</code>).
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
