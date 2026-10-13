import React, { useState, useEffect } from 'react';
import {
  Mail,
  Server,
  Lock,
  CheckCircle2,
  AlertCircle,
  Send,
  Eye,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Clock,
  User,
  Info
} from 'lucide-react';
import { safeFetchJson } from '../../utils/safeFetch';

interface SmtpConfigState {
  senderEmail: string;
  senderName: string;
  host: string;
  port: number;
  secure: boolean;
  username: string;
  password?: string;
  minIntervalPerUserSeconds: number;
  hasPassword?: boolean;
}

export const AdminSmtpSettingsView: React.FC = () => {
  const [config, setConfig] = useState<SmtpConfigState>({
    senderEmail: 'onboarding@resend.dev',
    senderName: 'SunuPost',
    host: 'smtp.resend.com',
    port: 465,
    secure: true,
    username: 'resend',
    password: '',
    minIntervalPerUserSeconds: 60
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testEmail, setTestEmail] = useState('mouhamadoualaminn@gmail.com');
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Email Preview State
  const [activePreviewTab, setActivePreviewTab] = useState<'welcome' | 'verification' | 'password_reset'>('welcome');
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // Auth headers helper for admin endpoints
  const getHeaders = (includeJson: boolean = true) => {
    let token = '';
    try {
      const saved = localStorage.getItem('sunupost_admin_session');
      if (saved) {
        const parsed = JSON.parse(saved);
        token = parsed?.token || parsed?.adminToken || '';
      }
    } catch {}
    return {
      ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
      'Authorization': `Bearer ${token}`,
      'x-admin-token': token,
      'x-admin-role': 'SUPER_ADMIN'
    };
  };

  // Fetch current config on load
  const loadConfig = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await safeFetchJson('/api/admin/smtp-config', {
        headers: getHeaders(false)
      });
      if (data.success && data.data) {
        setConfig(prev => ({
          ...prev,
          ...data.data,
          password: data.data.hasPassword ? '••••••••••••••••' : ''
        }));
      }
    } catch (e: any) {
      setErrorMessage("Impossible de charger la configuration SMTP actuelle.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadPreview = async (type: 'welcome' | 'verification' | 'password_reset') => {
    setIsLoadingPreview(true);
    try {
      const data = await safeFetchJson('/api/admin/smtp-preview', {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify({ type })
      });
      if (data.success && data.html) {
        setPreviewHtml(data.html);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingPreview(false);
    }
  };

  useEffect(() => {
    loadConfig();
    loadPreview('welcome');
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(null);
    setErrorMessage(null);

    try {
      const data = await safeFetchJson('/api/admin/smtp-config', {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify({
          senderEmail: config.senderEmail,
          senderName: config.senderName,
          host: config.host,
          port: Number(config.port),
          username: config.username,
          password: config.password,
          minIntervalPerUserSeconds: Number(config.minIntervalPerUserSeconds)
        })
      });

      if (data.success) {
        setSaveSuccess('Configuration SMTP et expéditeur enregistrée avec succès !');
        setTimeout(() => setSaveSuccess(null), 5000);
        await loadConfig();
      } else {
        setErrorMessage(data.error?.message || "Erreur lors de l'enregistrement de la configuration.");
      }
    } catch (e: any) {
      setErrorMessage(e.message || "Erreur réseau lors de l'enregistrement.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmail || !testEmail.includes('@')) {
      setTestResult({ success: false, message: 'Veuillez saisir une adresse e-mail de test valide.' });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const data = await safeFetchJson('/api/admin/smtp-test', {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify({ targetEmail: testEmail.trim() })
      });

      if (data.success) {
        setTestResult({
          success: true,
          message: data.data?.simulated
            ? `E-mail de test simulé avec succès pour ${testEmail} (aucune clé API renseignée, mode test local actif).`
            : `E-mail de test envoyé avec succès via Resend à ${testEmail} ! Vérifiez votre boîte de réception.`
        });
      } else {
        setTestResult({
          success: false,
          message: data.error?.message || "Échec de l'envoi de l'e-mail de test. Vérifiez votre clé API / mot de passe SMTP."
        });
      }
    } catch (e: any) {
      setTestResult({
        success: false,
        message: e.message || "Erreur réseau lors de l'envoi du test."
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-1">
            <Mail className="w-4 h-4" />
            <span>Passerelle E-mails & Notifications Resend</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Configuration E-mails & SMTP
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Configurez les détails d'expéditeur et les identifiants SMTP Resend pour envoyer automatiquement les e-mails de bienvenue, codes de confirmation et alertes aux commerçants inscrits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadConfig}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* Notifications / Alerts */}
      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Guide express : Comment trouver ses identifiants SMTP Resend */}
      <div className="p-5 sm:p-6 rounded-3xl bg-linear-to-r from-amber-50 via-orange-50 to-emerald-50 border border-amber-200/80 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-amber-900 font-black text-sm">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>Vous n'avez pas encore d'identifiants SMTP ? Voici comment les obtenir gratuitement en 2 minutes :</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs text-slate-700">
          <div className="p-3 bg-white/90 rounded-2xl border border-amber-100 space-y-1 shadow-2xs">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">1</span>
              <span>Créer un compte gratuit</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Allez sur <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="font-bold text-emerald-700 underline">resend.com</a> et inscrivez-vous en 30 secondes (3 000 e-mails/mois offerts sans carte bancaire).
            </p>
          </div>

          <div className="p-3 bg-white/90 rounded-2xl border border-amber-100 space-y-1 shadow-2xs">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">2</span>
              <span>Générer votre Clé d'API</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Dans le menu de gauche, cliquez sur <strong>API Keys</strong> &rarr; <strong>Create API Key</strong> &rarr; copiez la clé qui commence par <code className="bg-amber-100 text-amber-900 px-1 py-0.5 rounded font-mono">re_...</code>
            </p>
          </div>

          <div className="p-3 bg-white/90 rounded-2xl border border-amber-100 space-y-1 shadow-2xs">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">3</span>
              <span>Coller dans le champ Password</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Votre mot de passe SMTP <strong>est cette clé d'API</strong> ! Collez-la ci-dessous, puis cliquez sur <strong>Enregistrer</strong>.
            </p>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 italic">
          💡 Bon à savoir : Même sans identifiants renseignés, le mode simulation de SunuPost prend le relais automatiquement en arrière-plan sans bloquer aucun commerçant.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: SMTP Configuration Form */}
        <div className="lg:col-span-6 space-y-6">
          <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
            {/* Section 1: Sender details */}
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-emerald-600" />
                  <span>Sender details (Détails de l'expéditeur)</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Configure the sender information for your emails.
                </p>
              </div>

              {/* Sender email address */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Sender email address
                </label>
                <input
                  type="email"
                  value={config.senderEmail}
                  onChange={e => setConfig({ ...config, senderEmail: e.target.value })}
                  placeholder="onboarding@resend.dev"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-xs text-slate-900 font-mono transition"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  The email address the emails are sent from. (ex: <code className="text-emerald-700 font-semibold">onboarding@resend.dev</code>)
                </p>
              </div>

              {/* Sender name */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Sender name
                </label>
                <input
                  type="text"
                  value={config.senderName}
                  onChange={e => setConfig({ ...config, senderName: e.target.value })}
                  placeholder="SunuPost"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-xs text-slate-900 font-medium transition"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Name displayed in the recipient's inbox.
                </p>
              </div>
            </div>

            {/* Section 2: SMTP provider settings */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Server className="w-4 h-4 text-emerald-600" />
                  <span>SMTP provider settings</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Your SMTP credentials will always be encrypted in our database.
                </p>
              </div>

              {/* Host */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Host
                </label>
                <input
                  type="text"
                  value={config.host}
                  onChange={e => setConfig({ ...config, host: e.target.value })}
                  placeholder="smtp.resend.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-xs text-slate-900 font-mono transition"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Hostname or IP address of your SMTP server. (ex: <code className="text-emerald-700 font-semibold">smtp.resend.com</code>)
                </p>
              </div>

              {/* Port & Min Interval */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Port number
                  </label>
                  <input
                    type="number"
                    value={config.port}
                    onChange={e => setConfig({ ...config, port: parseInt(e.target.value, 10) || 465 })}
                    placeholder="465"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-xs text-slate-900 font-mono transition"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Port 465 (SSL) ou 587 (TLS). Évitez le port 25.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Minimum interval per user (sec)
                  </label>
                  <input
                    type="number"
                    value={config.minIntervalPerUserSeconds}
                    onChange={e => setConfig({ ...config, minIntervalPerUserSeconds: parseInt(e.target.value, 10) || 60 })}
                    placeholder="60"
                    min="1"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-xs text-slate-900 font-mono transition"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Délai min en secondes entre 2 e-mails au même destinataire (ex: 60s).
                  </p>
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={config.username}
                  onChange={e => setConfig({ ...config, username: e.target.value })}
                  placeholder="resend"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-xs text-slate-900 font-mono transition"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Username for your SMTP server. (ex: <code className="text-emerald-700 font-semibold">resend</code>)
                </p>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-800">
                    Password / API Key
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    {showPassword ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={config.password || ''}
                  onChange={e => setConfig({ ...config, password: e.target.value })}
                  placeholder="re_xxxxxxxxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 text-xs text-slate-900 font-mono transition"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Stored password is hidden. Enter your Resend API Key (starts with <code>re_...</code>) or SMTP password to replace it.
                </p>
              </div>
            </div>

            {/* Submit Save changes */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Resend SMTP • Port {config.port}
              </span>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSaving ? 'Enregistrement...' : 'Save changes (Enregistrer)'}</span>
              </button>
            </div>
          </form>

          {/* Test Email Box */}
          <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Send className="w-4 h-4 text-emerald-600" />
                <span>Tester l'envoi d'e-mail en direct</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Envoyez un e-mail réel pour vérifier que Resend délivre bien vos messages.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={testEmail}
                onChange={e => setTestEmail(e.target.value)}
                placeholder="votre-email@gmail.com"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-emerald-600 text-xs text-slate-900 font-mono"
              />
              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={isTesting}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isTesting ? 'Envoi...' : 'Envoyer un test'}</span>
              </button>
            </div>

            {testResult && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2.5 ${
                  testResult.success
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-rose-100 text-rose-900 border border-rose-300'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Email Templates Sent to Registered Users */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <span>Aperçu des e-mails envoyés aux inscrits</span>
                </h3>
                <span className="text-[11px] font-bold text-emerald-800 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                  Automatique
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Voici exactement ce que vos utilisateurs reçoivent dans leur boîte de réception :
              </p>
            </div>

            {/* Navigation Tabs for Previews */}
            <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
              <button
                type="button"
                onClick={() => {
                  setActivePreviewTab('welcome');
                  loadPreview('welcome');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activePreviewTab === 'welcome'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                1. Bienvenue & Essai 7 Jours
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePreviewTab('verification');
                  loadPreview('verification');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activePreviewTab === 'verification'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                2. Code de confirmation OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePreviewTab('password_reset');
                  loadPreview('password_reset');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activePreviewTab === 'password_reset'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                3. Réinitialisation mot de passe
              </button>
            </div>

            {/* Summary card of this email */}
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              {activePreviewTab === 'welcome' && (
                <div className="space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    <span>Déclencheur : Envoyé automatiquement dès la fin de l'inscription</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Accueille le commerçant, récapitule sa boutique et son quartier, active sa période d'essai 7 jours offerte et lui fournit le lien direct vers ses premières idées de vente.
                  </p>
                </div>
              )}
              {activePreviewTab === 'verification' && (
                <div className="space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                    <span>Déclencheur : Envoyé lors de la vérification de l'adresse e-mail</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Fournit un code de sécurité à 6 chiffres grand format et un bouton de validation direct valable 15 minutes.
                  </p>
                </div>
              )}
              {activePreviewTab === 'password_reset' && (
                <div className="space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-700" />
                    <span>Déclencheur : Envoyé quand l'utilisateur clique sur « Mot de passe oublié »</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Envoie le code OTP à 6 chiffres pour autoriser le changement immédiat de son mot de passe.
                  </p>
                </div>
              )}
            </div>

            {/* Live Email HTML Iframe Container */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
              <div className="bg-slate-200 px-3 py-1.5 text-[10px] font-mono text-slate-600 flex items-center justify-between border-b border-slate-300">
                <span className="truncate">De : {config.senderName} &lt;{config.senderEmail}&gt;</span>
                <span className="text-[10px] font-bold text-slate-500">Rendu Réactif</span>
              </div>
              {isLoadingPreview ? (
                <div className="h-96 flex items-center justify-center text-slate-400 text-xs">
                  Chargement de l'aperçu...
                </div>
              ) : (
                <iframe
                  title="Aperçu Email SunuPost"
                  srcDoc={previewHtml}
                  className="w-full h-[520px] bg-white border-0"
                  sandbox="allow-same-origin"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
