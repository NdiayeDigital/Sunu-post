import { createClient } from '@supabase/supabase-js';
import { safeFetchJson } from '../utils/safeFetch';

const envSupabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
const envSupabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  envSupabaseUrl &&
  envSupabaseAnonKey &&
  !envSupabaseAnonKey.includes('sb_publishable_4dk1tpLjTXktucbvVsSG3A_VYxp94KK')
);

const supabaseUrl = envSupabaseUrl || 'https://placeholder.supabase.co';
const supabaseAnonKey = envSupabaseAnonKey || 'placeholder_key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export const checkSupabaseConnection = async () => {
  if (!isSupabaseConfigured) {
    return { ok: false, status: 200, unconfigured: true };
  }
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
    });
    return { ok: res.status < 500, status: res.status };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
};

/**
 * Envoie un code d'authentification OTP à l'adresse e-mail.
 * Utilise directement l'API backend sécurisée si Supabase n'est pas configuré.
 */
export async function sendSupabaseOtp(email: string): Promise<{ success: boolean; message: string; isRateLimited?: boolean }> {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Tente l'envoi d'OTP natif Supabase uniquement si une instance valide est configurée
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: true
        }
      });

      if (!error) {
        return {
          success: true,
          message: `Code envoyé à ${cleanEmail}. Pensez à vérifier votre dossier Spam/Courrier indésirable.`
        };
      }
    } catch (err: any) {
      console.warn('[Supabase OTP] Exception client Supabase:', err?.message);
    }
  }

  // 2. Bascule transparente sur l'API backend sécurisée
  try {
    const data = await safeFetchJson('/api/auth/supabase-otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail })
    });
    if (data.success) {
      return {
        success: true,
        message: data.message || `Code d'authentification envoyé à ${cleanEmail}.`
      };
    }
  } catch {}

  return {
    success: false,
    message: `Impossible d'envoyer le code de vérification à ${cleanEmail}. Veuillez réessayer.`
  };
}

/**
 * Vérifie le code d'authentification à 6 chiffres via Supabase ou backend sécurisé.
 */
export async function verifySupabaseOtp(email: string, token: string): Promise<{ success: boolean; session?: any }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanToken = token.trim();

  // 1. Tente la vérification directe Supabase verifyOtp uniquement si configuré
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'email'
      });

      if (!error && (data?.session || data?.user)) {
        return { success: true, session: data.session };
      }
    } catch (err: any) {
      console.warn('[Supabase OTP] Exception verifyOtp:', err?.message);
    }
  }

  // 2. Tente la vérification backend sécurisée
  try {
    const data = await safeFetchJson('/api/auth/supabase-otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, code: cleanToken })
    });
    if (data.success && data.verified) {
      return { success: true };
    }
  } catch {}

  throw new Error('Code de sécurité incorrect ou expiré. Entrez le code à 6 chiffres reçu par e-mail.');
}

/**
 * Connexion directe Google OAuth via Supabase
 */
export async function signInWithGoogleSupabase(): Promise<{ data: any; error: any }> {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://sunu-post.vercel.app';
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: origin
    }
  });
}

