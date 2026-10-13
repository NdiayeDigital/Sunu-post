/**
 * Utilitaires pour la redirection immédiate et fiable vers la page de paiement Wave Sénégal
 * Lien Officiel Wave : https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/
 * Fonctionne dans tous les contextes (fenêtre autonome, iframe AI Studio, mobile, tablettes)
 */

export const DEFAULT_WAVE_URL = 'https://pay.wave.com/m/M_sn_3AtJgZ5N3PNg/c/sn/';
export const DEFAULT_SASPAY_URL = DEFAULT_WAVE_URL; // Rétro-compatibilité

/**
 * Exécute une redirection immédiate vers le lien officiel Wave Sénégal.
 */
export function executeWaveRedirect(targetUrl: string = DEFAULT_WAVE_URL): boolean {
  const url = targetUrl || DEFAULT_WAVE_URL;
  let hasNavigated = false;

  // 1. Tenter un clic programmatique sur un lien ancre HTML avec target="_blank"
  try {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    hasNavigated = true;
  } catch (err) {
    console.warn('[WaveRedirect] Erreur clic ancre HTML:', err);
  }

  // 2. Tenter window.open en secours immédiat
  try {
    const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
    if (newWindow) {
      hasNavigated = true;
    }
  } catch (err) {
    console.warn('[WaveRedirect] Erreur window.open:', err);
  }

  // 3. Si l'application n'est pas dans un iframe, rediriger la fenêtre principale
  const isIframe = typeof window !== 'undefined' && window.self !== window.top;
  if (!isIframe) {
    try {
      window.location.href = url;
      hasNavigated = true;
    } catch (err) {
      console.warn('[WaveRedirect] Erreur window.location.href:', err);
    }
  } else {
    // Dans un iframe, tenter de rediriger la fenêtre parente si autorisée
    try {
      if (window.top && window.top.location) {
        window.top.location.href = url;
        hasNavigated = true;
      }
    } catch {
      // Normal en cas de restriction de sécurité cross-origin iframe
    }
  }

  return hasNavigated;
}

// Alias pour compatibilité descendante
export const executeSassPayRedirect = executeWaveRedirect;
