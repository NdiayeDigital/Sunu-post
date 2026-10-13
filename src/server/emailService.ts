import nodemailer from 'nodemailer';

export interface SmtpConfig {
  senderEmail: string;
  senderName: string;
  host: string;
  port: number;
  secure: boolean;
  username: string;
  password?: string;
  minIntervalPerUserSeconds: number;
}

// Default SMTP Configuration as specified by user
const defaultSmtpHost = process.env.SMTP_HOST || 'smtp.resend.com';
const isDefaultHostResend = defaultSmtpHost.includes('resend');
const defaultSmtpPassword = isDefaultHostResend
  ? (process.env.RESEND_API_KEY || process.env.SMTP_PASS || '')
  : (process.env.SMTP_PASS || process.env.RESEND_API_KEY || '');

let currentSmtpConfig: SmtpConfig = {
  senderEmail: process.env.SMTP_FROM_EMAIL || 'onboarding@resend.dev',
  senderName: process.env.SMTP_FROM_NAME || 'SunuPost',
  host: defaultSmtpHost,
  port: parseInt(process.env.SMTP_PORT || '465', 10),
  secure: (process.env.SMTP_PORT ? process.env.SMTP_PORT === '465' : true),
  username: process.env.SMTP_USER || 'resend',
  password: defaultSmtpPassword,
  minIntervalPerUserSeconds: 60
};

// Track last sent timestamp per recipient to enforce minimum interval
const lastSentTimestamps = new Map<string, number>();
let smtpAuthFallbackActive = false;

/**
 * Returns the current active SMTP configuration (with password masked)
 */
export function getSmtpConfig(): Omit<SmtpConfig, 'password'> & { hasPassword: boolean; maskedPassword?: string } {
  const hasPass = Boolean(currentSmtpConfig.password && currentSmtpConfig.password.trim().length > 0);
  return {
    senderEmail: currentSmtpConfig.senderEmail,
    senderName: currentSmtpConfig.senderName,
    host: currentSmtpConfig.host,
    port: currentSmtpConfig.port,
    secure: currentSmtpConfig.secure,
    username: currentSmtpConfig.username,
    minIntervalPerUserSeconds: currentSmtpConfig.minIntervalPerUserSeconds,
    hasPassword: hasPass,
    maskedPassword: hasPass ? '••••••••••••••••' : undefined
  };
}

/**
 * Updates SMTP configuration at runtime (e.g. from Admin Console)
 */
export function updateSmtpConfig(newConfig: Partial<SmtpConfig>): void {
  smtpAuthFallbackActive = false;
  currentSmtpConfig = {
    ...currentSmtpConfig,
    ...newConfig,
    port: newConfig.port ? Number(newConfig.port) : currentSmtpConfig.port,
    secure: newConfig.port ? Number(newConfig.port) === 465 : currentSmtpConfig.secure,
    // Only overwrite password if a non-masked, non-empty value was provided
    password: (newConfig.password && !newConfig.password.includes('•••'))
      ? newConfig.password.trim()
      : currentSmtpConfig.password
  };
}

/**
 * Creates the Nodemailer transport instance
 */
function createTransport() {
  const isResend = currentSmtpConfig.host.includes('resend');
  const pass = currentSmtpConfig.password || (isResend
    ? (process.env.RESEND_API_KEY || process.env.SMTP_PASS || '')
    : (process.env.SMTP_PASS || process.env.RESEND_API_KEY || ''));
  return nodemailer.createTransport({
    host: currentSmtpConfig.host,
    port: currentSmtpConfig.port,
    secure: currentSmtpConfig.port === 465,
    auth: {
      user: currentSmtpConfig.username,
      pass: pass
    },
    tls: {
      rejectUnauthorized: false
    },
    // Useful timeout limits
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
}

/**
 * Base email sending function with Resend SMTP & HTTP Fallback
 */
export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
  skipRateLimit?: boolean;
  isTest?: boolean;
}): Promise<{ success: boolean; messageId?: string; error?: string; simulated?: boolean }> {
  const cleanTo = options.to.trim().toLowerCase();
  const now = Date.now();

  // Enforce minimum interval per user (60 seconds)
  if (!options.skipRateLimit) {
    const lastSent = lastSentTimestamps.get(cleanTo);
    const intervalMs = currentSmtpConfig.minIntervalPerUserSeconds * 1000;
    if (lastSent && now - lastSent < intervalMs) {
      const waitSeconds = Math.ceil((intervalMs - (now - lastSent)) / 1000);
      return {
        success: false,
        error: `Veuillez patienter ${waitSeconds} seconde(s) avant d'envoyer un autre e-mail à cette adresse.`
      };
    }
  }

  const isResend = currentSmtpConfig.host.includes('resend');
  const pass = currentSmtpConfig.password || (isResend
    ? (process.env.RESEND_API_KEY || process.env.SMTP_PASS || '')
    : (process.env.SMTP_PASS || process.env.RESEND_API_KEY || ''));
  const fromHeader = `"${currentSmtpConfig.senderName}" <${currentSmtpConfig.senderEmail}>`;

  // If no password or API key is set, or if previous auth failed, simulate safely without errors
  if (!pass || (smtpAuthFallbackActive && !options.isTest)) {
    lastSentTimestamps.set(cleanTo, now);
    return {
      success: true,
      simulated: true,
      messageId: `sim_${Date.now()}`
    };
  }

  // 1. Try Resend REST API first if host is smtp.resend.com and pass looks like a Resend API key ('re_...')
  if (currentSmtpConfig.host.includes('resend') && pass.startsWith('re_')) {
    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${pass}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: fromHeader,
          to: [cleanTo],
          subject: options.subject,
          html: options.html,
          text: options.text
        })
      });

      if (resendRes.ok) {
        const data = await resendRes.json().catch(() => ({}));
        lastSentTimestamps.set(cleanTo, now);
        return {
          success: true,
          messageId: data.id || `resend_${Date.now()}`
        };
      } else {
        const errJson = await resendRes.json().catch(() => ({}));
        console.warn('[Resend API Error, falling back to SMTP]:', errJson);
      }
    } catch (apiErr) {
      console.warn('[Resend API fetch failed, falling back to SMTP]:', apiErr);
    }
  }

  // 2. SMTP Transport fallback
  try {
    const transporter = createTransport();
    const info = await transporter.sendMail({
      from: fromHeader,
      to: cleanTo,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]+>/g, ' ')
    });

    lastSentTimestamps.set(cleanTo, now);
    return {
      success: true,
      messageId: info.messageId
    };
  } catch (err: any) {
    const errorMsg = err?.message || String(err);
    const isIpRestricted = errorMsg.includes('525') || errorMsg.includes('Unauthorized IP');
    const isAuthFailed = errorMsg.includes('535') || errorMsg.includes('Authentication failed');
    const isNetworkRestricted = errorMsg.includes('ETIMEDOUT') || errorMsg.includes('ECONNREFUSED') || errorMsg.includes('ENOTFOUND');

    if (isIpRestricted) {
      console.warn(`[SMTP Notice]: Adresse IP du serveur non autorisée par le relais SMTP (${errorMsg}).`);
      if (options.isTest) {
        return {
          success: false,
          error: "Connexion SMTP refusée (525 5.7.1 Unauthorized IP address) : L'adresse IP de votre serveur n'est pas autorisée dans les paramètres de sécurité de votre compte SMTP (ex: Brevo). Veuillez autoriser l'adresse IP de votre serveur ou désactiver la restriction d'adresse IP dans les paramètres de votre relais SMTP."
        };
      }
      // For user onboarding or transactional emails: fall back safely to simulated delivery without breaking user flow
      lastSentTimestamps.set(cleanTo, now);
      return {
        success: true,
        simulated: true,
        messageId: `sim_ip_fallback_${Date.now()}`
      };
    }

    if (isAuthFailed) {
      smtpAuthFallbackActive = true;
      if (options.isTest) {
        return {
          success: false,
          error: "Identifiants SMTP invalides (535 5.7.8 Authentication failed) : Veuillez vérifier votre utilisateur et mot de passe ou clé API dans les paramètres SMTP."
        };
      }
      lastSentTimestamps.set(cleanTo, now);
      return {
        success: true,
        simulated: true,
        messageId: `sim_auth_fallback_${Date.now()}`
      };
    }

    if (isNetworkRestricted && !options.isTest) {
      console.warn(`[SMTP Notice]: Connexion réseau SMTP indisponible (${errorMsg}), bascule en mode simulation.`);
      lastSentTimestamps.set(cleanTo, now);
      return {
        success: true,
        simulated: true,
        messageId: `sim_net_fallback_${Date.now()}`
      };
    }

    console.warn('[SMTP Notice]:', errorMsg);
    return {
      success: false,
      error: errorMsg || 'Erreur lors de l’envoi de l’e-mail via le serveur SMTP'
    };
  }
}

/**
 * Template Helper: Modern SunuPost Branded Layout
 */
function renderSunuPostEmailLayout(params: {
  title: string;
  badge?: string;
  preheader?: string;
  contentHtml: string;
  callToAction?: { label: string; url: string };
  recipientEmail: string;
}): string {
  const currentYear = new Date().getFullYear();
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${params.title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #f8fafc;
      color: #0f172a;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      width: 100%;
      background-color: #f8fafc;
      padding: 40px 16px;
    }
    .container {
      max-width: 580px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01);
      border: 1px solid #e2e8f0;
    }
    .header {
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      padding: 32px 32px 28px;
      text-align: center;
      color: #ffffff;
    }
    .logo-badge {
      display: inline-block;
      background-color: #f59e0b;
      color: #1e3a8a;
      font-weight: 900;
      font-size: 16px;
      padding: 6px 14px;
      border-radius: 12px;
      letter-spacing: 0.5px;
      margin-bottom: 12px;
      box-shadow: 0 4px 10px rgba(245, 158, 11, 0.3);
    }
    .header-title {
      font-size: 22px;
      font-weight: 800;
      margin: 0 0 6px;
      letter-spacing: -0.3px;
    }
    .header-sub {
      font-size: 13px;
      color: #d1fae5;
      margin: 0;
      font-weight: 500;
    }
    .body-content {
      padding: 32px;
      color: #334155;
      line-height: 1.6;
      font-size: 14px;
    }
    .highlight-card {
      background-color: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 14px;
      padding: 18px 20px;
      margin: 20px 0;
    }
    .btn-cta {
      display: inline-block;
      background-color: #059669;
      color: #ffffff !important;
      text-decoration: none;
      font-weight: 700;
      font-size: 14px;
      padding: 14px 28px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 4px 12px rgba(5, 150, 105, 0.25);
      margin: 10px 0;
    }
    .code-box {
      background-color: #f8fafc;
      border: 2px dashed #059669;
      border-radius: 14px;
      padding: 16px;
      text-align: center;
      margin: 24px 0;
    }
    .code-digits {
      font-family: 'Courier New', Courier, monospace;
      font-size: 32px;
      font-weight: 900;
      letter-spacing: 8px;
      color: #047857;
    }
    .footer {
      background-color: #f8fafc;
      padding: 24px 32px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
      font-size: 11px;
      color: #64748b;
    }
    .footer a {
      color: #059669;
      text-decoration: none;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <!-- Header -->
      <div class="header">
        <div class="logo-badge">SunuPost</div>
        <h1 class="header-title">${params.title}</h1>
        <p class="header-sub">L'Assistant Commercial des Vendeurs Sénégalais</p>
      </div>

      <!-- Main Body -->
      <div class="body-content">
        ${params.contentHtml}

        ${params.callToAction ? `
          <div style="text-align: center; margin: 28px 0 10px;">
            <a href="${params.callToAction.url}" class="btn-cta" target="_blank">
              ${params.callToAction.label} &rarr;
            </a>
          </div>
        ` : ''}
      </div>

      <!-- Footer -->
      <div class="footer">
        <p style="margin: 0 0 8px; font-weight: 600; color: #334155;">
          SunuPost Sénégal • Dakar, Sénégal
        </p>
        <p style="margin: 0 0 12px;">
          Cet e-mail a été envoyé à <strong>${params.recipientEmail}</strong>. 
          Pour toute assistance, contactez notre équipe sur WhatsApp au <a href="https://wa.me/221776064596" target="_blank">+221 77 606 45 96</a>.
        </p>
        <p style="margin: 0; color: #94a3b8;">
          &copy; ${currentYear} SunuPost. Tous droits réservés.
        </p>
      </div>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * 1. Email de Bienvenue & Démarrage de l'Essai Gratuit 7 Jours
 */
export async function sendWelcomeEmail(params: {
  to: string;
  name: string;
  businessName?: string;
  planName?: string;
  appUrl?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const appUrl = params.appUrl || process.env.APP_URL || 'https://sunupost.sn';
  const firstName = params.name.split(' ')[0] || 'Cher commerçant';
  const business = params.businessName || 'votre boutique';
  const plan = params.planName || 'Essai Gratuit 7 Jours';

  const html = renderSunuPostEmailLayout({
    title: 'Dalal ak jàmm ci SunuPost !',
    recipientEmail: params.to,
    callToAction: {
      label: 'Accéder à mes idées de vente',
      url: `${appUrl}`
    },
    contentHtml: `
      <p style="font-size: 16px; font-weight: 700; color: #0f172a; margin-top: 0;">
        Bonjour ${firstName},
      </p>
      <p>
        Toute l’équipe de <strong>SunuPost</strong> vous souhaite chaleureusement la bienvenue ! 
        Votre compte pour la boutique <strong>« ${business} »</strong> est maintenant configuré.
      </p>

      <div class="highlight-card">
        <div style="font-weight: 800; color: #065f46; margin-bottom: 6px; font-size: 14px;">
          🎁 Votre formule activée : ${plan}
        </div>
        <p style="margin: 0; font-size: 13px; color: #047857;">
          Profitez d'un accès complet à nos textes de vente exclusifs calibrés pour les acheteurs sénégalais sur WhatsApp et les réseaux sociaux.
        </p>
      </div>

      <p style="font-weight: 700; color: #1e293b; margin-bottom: 8px;">
        Voici ce qui vous attend dès aujourd'hui dans votre espace :
      </p>
      <ul style="padding-left: 20px; margin: 0 0 20px; font-size: 13.5px; color: #475569;">
        <li style="margin-bottom: 8px;">
          <strong>Idées de vente prêtes à poster</strong> : Textes persuasifs avec prix en FCFA, livraison et emojis vendeurs.
        </li>
        <li style="margin-bottom: 8px;">
          <strong>Variantes en Wolof commercial</strong> : Des accroches locales (« Dafa neex », « Arrivage bou yess ») qui créent la confiance.
        </li>
        <li style="margin-bottom: 8px;">
          <strong>Calendrier des heures de pointe</strong> : Postez au bon moment (08h30, 13h00 et 19h00) pour multiplier vos commandes.
        </li>
        <li style="margin-bottom: 8px;">
          <strong>Assistant de Closing WhatsApp</strong> : Réponses prêtes pour convaincre les clients hésitants.
        </li>
      </ul>

      <p style="font-size: 13px; color: #64748b; margin-top: 24px;">
        Une question ? Besoin d'un conseil pour votre secteur ? Notre support commerçant est disponible sur WhatsApp 7j/7 au <strong>+221 77 606 45 96</strong>.
      </p>
    `
  });

  return sendEmail({
    to: params.to,
    subject: `Bienvenue sur SunuPost, ${firstName} ! Vos idées de vente sont prêtes 🇸🇳`,
    html
  });
}

/**
 * 2. Email de Confirmation / Vérification d'adresse e-mail (Code OTP)
 */
export async function sendVerificationEmail(params: {
  to: string;
  firstName?: string;
  code: string;
  token?: string;
  appUrl?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const appUrl = params.appUrl || process.env.APP_URL || 'https://sunupost.sn';
  const name = params.firstName ? params.firstName.trim() : 'Cher commerçant';
  const verifyLink = params.token 
    ? `${appUrl}?verifyToken=${params.token}&email=${encodeURIComponent(params.to)}`
    : appUrl;

  const html = renderSunuPostEmailLayout({
    title: 'Confirmez votre adresse e-mail',
    recipientEmail: params.to,
    callToAction: {
      label: 'Valider mon compte en 1 clic',
      url: verifyLink
    },
    contentHtml: `
      <p style="font-size: 16px; font-weight: 700; color: #0f172a; margin-top: 0;">
        Bonjour ${name},
      </p>
      <p>
        Merci de votre inscription sur <strong>SunuPost</strong> ! Pour sécuriser votre compte et activer vos publications de vente, veuillez saisir ce code de confirmation :
      </p>

      <div class="code-box">
        <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; margin-bottom: 6px;">
          Votre code de validation (valable 15 minutes)
        </div>
        <div class="code-digits">${params.code}</div>
      </div>

      <p style="font-size: 13px; color: #64748b; text-align: center;">
        Vous pouvez également cliquer directement sur le bouton ci-dessous pour confirmer automatiquement votre e-mail :
      </p>
    `
  });

  return sendEmail({
    to: params.to,
    subject: `${params.code} est votre code de confirmation SunuPost 🇸🇳`,
    html
  });
}

/**
 * 3. Email de Réinitialisation de Mot de Passe (Code OTP)
 */
export async function sendPasswordResetEmail(params: {
  to: string;
  name?: string;
  code: string;
  appUrl?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const firstName = params.name ? params.name.split(' ')[0] : 'Cher commerçant';

  const html = renderSunuPostEmailLayout({
    title: 'Réinitialisation de votre mot de passe',
    recipientEmail: params.to,
    contentHtml: `
      <p style="font-size: 16px; font-weight: 700; color: #0f172a; margin-top: 0;">
        Bonjour ${firstName},
      </p>
      <p>
        Une demande de réinitialisation de mot de passe a été effectuée pour votre compte SunuPost.
      </p>

      <div class="code-box">
        <div style="font-size: 11px; text-transform: uppercase; font-weight: 700; color: #64748b; margin-bottom: 6px;">
          Code de sécurité à 6 chiffres (valable 15 minutes)
        </div>
        <div class="code-digits">${params.code}</div>
      </div>

      <p style="font-size: 13px; color: #64748b;">
        Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet e-mail en toute sécurité. Votre mot de passe actuel reste inchangé.
      </p>
    `
  });

  return sendEmail({
    to: params.to,
    subject: `Code de réinitialisation SunuPost : ${params.code}`,
    html
  });
}

/**
 * 4. Email de Test SMTP (pour tester la configuration Resend)
 */
export async function sendTestEmail(targetEmail: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const html = renderSunuPostEmailLayout({
    title: 'Test de Configuration SMTP Resend',
    recipientEmail: targetEmail,
    contentHtml: `
      <div style="background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 14px 16px; border-radius: 8px; margin-bottom: 16px;">
        <strong style="color: #065f46; font-size: 14px;">✅ Connexion SMTP réussie avec Resend !</strong>
        <p style="margin: 4px 0 0; font-size: 13px; color: #047857;">
          Vos paramètres de messagerie SunuPost sont parfaitement configurés et fonctionnels.
        </p>
      </div>
      <p style="font-size: 13.5px; color: #334155;">
        Détails de configuration vérifiés :
      </p>
      <ul style="font-size: 12.5px; color: #475569; padding-left: 18px; line-height: 1.8;">
        <li><strong>Expéditeur :</strong> ${currentSmtpConfig.senderName} &lt;${currentSmtpConfig.senderEmail}&gt;</li>
        <li><strong>Serveur SMTP :</strong> ${currentSmtpConfig.host}:${currentSmtpConfig.port}</li>
        <li><strong>Nom d'utilisateur :</strong> ${currentSmtpConfig.username}</li>
        <li><strong>Horodatage du test :</strong> ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' })} (Heure de Dakar)</li>
      </ul>
      <p style="font-size: 13px; color: #64748b; margin-top: 16px;">
        Les nouveaux utilisateurs inscrits par e-mail recevront désormais automatiquement leurs e-mails de bienvenue et codes de confirmation.
      </p>
    `
  });

  return sendEmail({
    to: targetEmail,
    subject: '✅ Test de configuration SMTP réussi - SunuPost',
    html,
    skipRateLimit: true,
    isTest: true
  });
}

/**
 * 5. Email d'Alerte Administrateur : Nouvelle Inscription & Identifiants Commerçant
 * Permet au Super Administrateur de recevoir immédiatement toutes les informations et identifiants du nouvel adhérent
 */
export async function sendAdminNewUserAlertEmail(params: {
  adminEmail?: string;
  userName: string;
  businessName: string;
  phone: string;
  email: string;
  password?: string;
  planName?: string;
  paymentMethod?: string;
  sectorId?: string;
  neighborhood?: string;
  appUrl?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const targetAdminEmail = params.adminEmail || process.env.ADMIN_EMAIL || 'mouhamadoualaminn@gmail.com';
  const appUrl = params.appUrl || process.env.APP_URL || 'https://sunupost.sn';
  const cleanPhoneDigits = (params.phone || '').replace(/\D/g, '');
  const waContactUrl = `https://wa.me/${cleanPhoneDigits}`;
  const nowStr = new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Dakar' });

  const html = renderSunuPostEmailLayout({
    title: '👤 Nouveau Commerçant Inscrit',
    recipientEmail: targetAdminEmail,
    callToAction: {
      label: 'Accéder à la Console Super Admin',
      url: `${appUrl}/#admin`
    },
    contentHtml: `
      <div style="background-color: #f0fdf4; border-left: 4px solid #059669; padding: 14px 16px; border-radius: 8px; margin-bottom: 20px;">
        <strong style="color: #065f46; font-size: 15px;">🎉 Un nouveau marchand vient de créer son compte !</strong>
        <p style="margin: 4px 0 0; font-size: 13px; color: #047857;">
          L'adhérent a complété son inscription. Vous pouvez le contacter directement sur WhatsApp ou vérifier son abonnement Wave.
        </p>
      </div>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 12px; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
          📋 Informations Générales
        </h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b; width: 140px;"><strong>Commerçant :</strong></td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 700;">${params.userName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;"><strong>Boutique :</strong></td>
            <td style="padding: 6px 0; color: #047857; font-weight: 800;">${params.businessName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;"><strong>Secteur :</strong></td>
            <td style="padding: 6px 0; color: #334155;">${params.sectorId || 'Mode & Prêt-à-porter'}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;"><strong>Zone / Quartier :</strong></td>
            <td style="padding: 6px 0; color: #334155;">${params.neighborhood || 'Dakar'}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;"><strong>Formule choisie :</strong></td>
            <td style="padding: 6px 0; color: #b45309; font-weight: 700;">${params.planName || 'Pack Mensuel Pro (4 900 FCFA)'}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;"><strong>Moyen de règlement :</strong></td>
            <td style="padding: 6px 0; color: #0284c7; font-weight: 700;">🌊 Wave Sénégal</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;"><strong>Date d'inscription :</strong></td>
            <td style="padding: 6px 0; color: #334155;">${nowStr} (GMT / Dakar)</td>
          </tr>
        </table>
      </div>

      <!-- Section Identifiants Commerçant -->
      <div style="background-color: #ecfeff; border: 2px dashed #06b6d4; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
        <h3 style="margin: 0 0 10px; font-size: 14px; font-weight: 800; color: #0e7490; text-transform: uppercase; letter-spacing: 0.5px;">
          🔑 Identifiants d'Accès du Marchand
        </h3>
        <p style="margin: 0 0 12px; font-size: 12px; color: #155e75;">
          Ces identifiants permettent au commerçant de se connecter à l'application. Vous pouvez les lui transmettre en cas d'oubli ou d'assistance :
        </p>
        <div style="background-color: #ffffff; border-radius: 8px; padding: 12px; border: 1px solid #bae6fd;">
          <div style="font-size: 13px; margin-bottom: 8px;">
            <strong style="color: #0369a1;">📱 Téléphone (Identifiant) :</strong> 
            <span style="font-family: monospace; font-size: 14px; font-weight: bold; color: #0f172a; margin-left: 6px;">${params.phone}</span>
          </div>
          <div style="font-size: 13px; margin-bottom: 8px;">
            <strong style="color: #0369a1;">📧 Email de secours :</strong> 
            <span style="font-family: monospace; font-size: 13px; color: #0f172a; margin-left: 6px;">${params.email}</span>
          </div>
          <div style="font-size: 13px;">
            <strong style="color: #0369a1;">🔐 Mot de passe initial :</strong> 
            <span style="font-family: monospace; font-size: 14px; font-weight: 900; color: #059669; background-color: #f0fdf4; padding: 2px 8px; border-radius: 6px; margin-left: 6px;">
              ${params.password || '(Défini lors de l\'inscription)'}
            </span>
          </div>
        </div>
      </div>

      <!-- Actions Rapides -->
      <div style="text-align: center; margin: 20px 0;">
        <a href="${waContactUrl}" target="_blank" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 12px 20px; border-radius: 10px; margin-right: 8px; box-shadow: 0 2px 8px rgba(37, 211, 102, 0.3);">
          💬 Contacter le Marchand sur WhatsApp (${params.phone})
        </a>
      </div>
    `
  });

  return sendEmail({
    to: targetAdminEmail,
    subject: `🚨 [Nouveau Commerçant] ${params.businessName} (${params.userName}) s'est inscrit sur SunuPost`,
    html,
    skipRateLimit: true
  });
}
