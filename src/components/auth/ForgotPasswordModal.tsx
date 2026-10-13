import React, { useState, useEffect } from 'react';
import {
  X,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Mail,
  Lock,
  RotateCcw,
  Check,
  Copy,
  MessageCircle
} from 'lucide-react';
import { LogoSP } from '../LogoSP';
import { PasswordInput } from '../PasswordInput';
import { safeFetchJson } from '../../utils/safeFetch';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (identifier: string) => void;
  initialIdentifier?: string;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialIdentifier = ''
}) => {
  const [step, setStep] = useState<'REQUEST' | 'VERIFY' | 'SUCCESS'>('REQUEST');
  const [channel, setChannel] = useState<'SMS' | 'EMAIL'>('SMS');
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [whatsappLink, setWhatsappLink] = useState<string | null>(null);
  const [maskedDestination, setMaskedDestination] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('REQUEST');
      setErrorMessage(null);
      setSuccessMessage(null);
      setCode('');
      setNewPassword('');
      setConfirmPassword('');
      setDevCodeHint(null);
      setMaskedDestination(null);
      setResendCooldown(0);
      if (initialIdentifier) {
        setIdentifier(initialIdentifier);
        if (initialIdentifier.includes('@')) {
          setChannel('EMAIL');
        } else {
          setChannel('SMS');
        }
      }
    }
  }, [isOpen, initialIdentifier]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Auto-detect channel from user input
  const handleIdentifierChange = (val: string) => {
    setIdentifier(val);
    if (val.includes('@')) {
      setChannel('EMAIL');
    } else if (val.replace(/\D/g, '').length >= 4) {
      setChannel('SMS');
    }
  };

  if (!isOpen) return null;

  // Step 1: Request 6-digit OTP code (by SMS or Email)
  const handleRequestCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    if (!identifier.trim()) {
      setErrorMessage(
        channel === 'SMS'
          ? 'Veuillez saisir votre numéro de téléphone (ex: +221 77 123 45 67).'
          : 'Veuillez renseigner votre adresse e-mail (ex: boutique@gmail.com).'
      );
      return;
    }

    setIsLoading(true);
    try {
      const data = await safeFetchJson('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          preferredChannel: channel.toLowerCase()
        })
      });
      if (data.success) {
        const receivedCode = data.data?.code || data.data?.devCodeHint;
        setSuccessMessage(data.message || 'Code à 6 chiffres généré avec succès.');
        if (data.data?.maskedDestination) {
          setMaskedDestination(data.data.maskedDestination);
        }
        if (data.data?.channel) {
          setChannel(data.data.channel);
        }
        if (data.data?.whatsappLink) {
          setWhatsappLink(data.data.whatsappLink);
        }
        if (receivedCode) {
          setDevCodeHint(receivedCode);
          setCode(receivedCode); // Pre-fill directly so user is never blocked
        }
        setResendCooldown(60); // 60s cooldown before next resend
        setStep('VERIFY');
      } else {
        setErrorMessage(data.error?.message || 'Aucun compte associé à cet identifiant.');
      }
    } catch {
      setErrorMessage('Erreur de communication avec le serveur. Veuillez vérifier votre connexion.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Validate 6-digit code and apply new password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanCode = code.trim();
    if (!cleanCode || cleanCode.length !== 6) {
      setErrorMessage('Veuillez saisir l\'intégralité du code de sécurité à 6 chiffres.');
      return;
    }

    if (!newPassword.trim() || newPassword.trim().length < 6) {
      setErrorMessage('Le mot de passe doit comporter au moins 6 caractères.');
      return;
    }

    if (newPassword.trim() !== confirmPassword.trim()) {
      setErrorMessage('Les deux mots de passe saisis ne sont pas identiques.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await safeFetchJson('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          code: cleanCode,
          newPassword: newPassword.trim()
        })
      });
      if (data.success) {
        setStep('SUCCESS');
        setTimeout(() => {
          onSuccess(identifier.trim());
          onClose();
        }, 1800);
      } else {
        setErrorMessage(data.error?.message || 'Code de réinitialisation invalide ou expiré.');
      }
    } catch {
      setErrorMessage('Erreur lors de la réinitialisation du mot de passe. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const isPasswordMatching = newPassword.length >= 6 && newPassword === confirmPassword;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 pb-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <LogoSP size="sm" />
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white leading-tight">
                {step === 'SUCCESS' ? 'Mot de passe modifié !' : 'Récupération de compte'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {step === 'REQUEST' && 'Code à 6 chiffres par SMS ou E-mail'}
                {step === 'VERIFY' && 'Vérification du code de sécurité'}
                {step === 'SUCCESS' && 'Accès sécurisé rétabli'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="font-medium leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: REQUEST CODE */}
          {step === 'REQUEST' && (
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-950 leading-relaxed">
                <p className="font-semibold text-emerald-900 mb-1">
                  Récupérez votre accès en toute autonomie
                </p>
                Vous recevrez un <strong>code sécurisé à 6 chiffres</strong> par SMS ou e-mail pour créer un nouveau mot de passe instantanément.
              </div>

              {/* Channel Selector Toggle */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Méthode d'envoi du code
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setChannel('SMS')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition cursor-pointer ${
                      channel === 'SMS'
                        ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>SMS (+221)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannel('EMAIL')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition cursor-pointer ${
                      channel === 'EMAIL'
                        ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>E-mail</span>
                  </button>
                </div>
              </div>

              {/* Identifier Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {channel === 'SMS' ? 'Numéro de téléphone' : 'Adresse e-mail'}
                </label>
                <div className="relative">
                  <input
                    type={channel === 'EMAIL' ? 'email' : 'text'}
                    required
                    value={identifier}
                    onChange={e => handleIdentifierChange(e.target.value)}
                    placeholder={
                      channel === 'SMS'
                        ? 'Ex: +221 77 654 32 10 ou 78 123 45 67'
                        : 'Ex: boutique@gmail.com'
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden font-medium"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {channel === 'SMS' ? (
                      <Smartphone className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Mail className="w-4 h-4 text-emerald-700" />
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {channel === 'SMS'
                    ? 'Le SMS sera envoyé sur votre numéro Orange, Free ou Expresso.'
                    : 'Un message contenant le code à 6 chiffres vous sera envoyé.'}
                </p>
              </div>

              <button
                type="submit"
                id="btn-request-reset-code"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#0B3D2E] hover:bg-[#082a20] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                ) : (
                  <>
                    <span>Envoyer le code à 6 chiffres</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium hover:underline cursor-pointer"
                >
                  ← Retour à la connexion
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: VERIFY CODE AND SET NEW PASSWORD */}
          {step === 'VERIFY' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              {/* Destination badge */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {channel === 'SMS' ? (
                    <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Code envoyé par {channel === 'SMS' ? 'SMS' : 'e-mail'} à :
                    </span>
                    <strong className="text-slate-900 font-mono text-xs">
                      {maskedDestination || identifier}
                    </strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('REQUEST')}
                  className="text-[11px] text-emerald-700 font-bold hover:underline cursor-pointer"
                >
                  Modifier
                </button>
              </div>

              {/* 6-Digit Code Instant Display Card */}
              {devCodeHint && (
                <div className="p-4 rounded-2xl bg-emerald-50/90 border-2 border-emerald-400 text-emerald-950 text-xs shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-xs">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>Votre code de réinitialisation :</span>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                      Valable 15 min
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-emerald-300 shadow-inner">
                    <span className="font-mono text-xl sm:text-2xl font-black tracking-[0.25em] text-[#0B3D2E]">
                      {devCodeHint}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCode(devCodeHint);
                        if (typeof navigator !== 'undefined' && navigator.clipboard) {
                          navigator.clipboard.writeText(devCodeHint);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }
                      }}
                      className="text-xs font-bold bg-[#0B3D2E] hover:bg-[#082a20] text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          <span>Copié & Rempli</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-emerald-300" />
                          <span>Remplir le code</span>
                        </>
                      )}
                    </button>
                  </div>

                  {whatsappLink && (
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Assistance & Réception sur WhatsApp (+221 77 606 45 96)</span>
                    </a>
                  )}
                </div>
              )}

              {/* 6-Digit Code Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Code de sécurité à 6 chiffres
                  </label>
                  <span className="text-[11px] text-slate-400">Expire dans 15 min</span>
                </div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • • • •"
                  className="w-full text-center tracking-[0.35em] font-mono text-xl font-bold py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden bg-slate-50/50"
                  autoFocus
                />
              </div>

              {/* New Password */}
              <div>
                <PasswordInput
                  label="Nouveau mot de passe"
                  required
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Au moins 6 caractères"
                />
              </div>

              {/* Confirm Password */}
              <div>
                <PasswordInput
                  label="Confirmez le nouveau mot de passe"
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Répétez le mot de passe"
                />
                {confirmPassword && (
                  <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                    {isPasswordMatching ? (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Les mots de passe correspondent
                      </span>
                    ) : (
                      <span className="text-rose-600 font-medium">
                        Les mots de passe ne correspondent pas encore
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('REQUEST')}
                  className="w-1/3 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition cursor-pointer"
                >
                  ← Retour
                </button>
                <button
                  type="submit"
                  id="btn-confirm-new-password"
                  disabled={isLoading || code.length !== 6 || newPassword.length < 6 || !isPasswordMatching}
                  className="flex-1 py-2.5 rounded-xl bg-[#0B3D2E] hover:bg-[#082a20] text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                  ) : (
                    <span>Valider et enregistrer</span>
                  )}
                </button>
              </div>

              {/* Resend Code Button with countdown */}
              <div className="text-center pt-1 border-t border-slate-100">
                {resendCooldown > 0 ? (
                  <span className="text-xs text-slate-400 font-medium">
                    Renvoyer un nouveau code dans {resendCooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRequestCode()}
                    disabled={isLoading}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Renvoyer un nouveau code</span>
                  </button>
                )}
              </div>
            </form>
          )}

          {/* STEP 3: SUCCESS CONFIRMATION */}
          {step === 'SUCCESS' && (
            <div className="py-8 text-center space-y-3 animate-in fade-in zoom-in-95">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9 text-emerald-600 animate-bounce" />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">Mot de passe réinitialisé !</h4>
              <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                Votre nouveau mot de passe a été enregistré avec succès. Redirection vers la page de connexion en cours...
              </p>
              <div className="pt-2">
                <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
