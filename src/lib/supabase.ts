import { createClient } from '@supabase/supabase-js';
import { safeFetchJson } from '../utils/safeFetch';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL || 'https://rnipfwkqbwmsrtwijqxd.supabase.co';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_4dk1tpLjTXktucbvVsSG3A_VYxp94KK';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export const checkSupabaseConnection = async () => {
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
 * Envoie un code d'authentification OTP à l'adresse e-mail depuis Supabase.
 * En cas de limite d'envoi e-mail de l'instance gratuite Supabase,
 * bascule sur l'API de secours sans jamais bloquer l'utilisateur.
 */
export async function sendSupabaseOtp(email: string): Promise<{ success: boolean; message: string; isRateLimited?: boolean }> {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Tente l'envoi d'OTP natif Supabase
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

    console.warn('[Supabase OTP] Notice signInWithOtp:', error.message);
    const isRate = error.message?.toLowerCase().includes('rate limit') || error.message?.toLowerCase().includes('over_email_send_rate_limit');
    if (isRate) {
      // Bascule sur l'envoi backend sécurisé
    }
  } catch (err: any) {
    console.warn('[Supabase OTP] Exception client Supabase:', err?.message);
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

  // 1. Tente la vérification directe Supabase verifyOtp
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanToken,
      type: 'email'
    });

    if (!error && (data?.session || data?.user)) {
      return { success: true, session: data.session };
    }
    if (error) {
      console.warn('[Supabase OTP] Notice verifyOtp:', error.message);
    }
  } catch (err: any) {
    console.warn('[Supabase OTP] Exception verifyOtp:', err?.message);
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

