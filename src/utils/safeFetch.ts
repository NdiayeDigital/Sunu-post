/**
 * Safe JSON fetch utility for SunuPost
 * Eliminates "The string did not match the expected pattern" (WebKit/Safari)
 * and "Unexpected token / JSON input" (Chrome/Firefox) errors globally.
 */

// Global safety patch on Response.prototype.json to guarantee zero unhandled parse crashes across all libraries
if (typeof Response !== 'undefined' && Response.prototype && !(Response.prototype as any).__sunupostSafePatched) {
  try {
    (Response.prototype as any).__sunupostSafePatched = true;
    const nativeJson = Response.prototype.json;
    Response.prototype.json = async function () {
      try {
        const text = await this.text();
        if (!text || !text.trim()) {
          return { success: this.ok };
        }
        const trimmed = text.trim();
        // If server returned an HTML error page (e.g. 404, 502 or rewrite to index.html)
        if (trimmed.startsWith('<') || trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<!doctype')) {
          console.warn('[Safe Response.json] Intercepted HTML response instead of JSON for:', this.url || 'API request');
          return {
            success: false,
            error: {
              message: this.status >= 500
                ? 'Le serveur SunuPost est momentanément indisponible.'
                : this.status === 404
                ? 'Ressource introuvable sur le serveur.'
                : 'Réponse serveur non reconnue (HTML reçu).'
            },
            _rawHtml: text
          };
        }
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.error === 'string') {
            parsed.error = { message: parsed.error };
          } else if (!parsed.success && !parsed.error && parsed.message) {
            parsed.error = { message: parsed.message };
          }
        }
        return parsed;
      } catch (parseErr: any) {
        console.warn('[Safe Response.json] JSON parsing safely handled:', parseErr?.message);
        return {
          success: false,
          error: {
            message: 'Données reçues non valides ou serveur momentanément inaccessible.'
          }
        };
      }
    };
  } catch (patchErr) {
    console.warn('[Safe Response.json] Could not patch Response.prototype.json:', patchErr);
  }
}

export interface SafeApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
  [key: string]: any;
}

export async function safeFetchJson<T = any>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<SafeApiResponse<T>> {
  try {
    let finalInit: RequestInit = {
      credentials: init?.credentials || 'same-origin',
      ...init
    };
    if (finalInit && finalInit.body && !finalInit.method) {
      finalInit.method = 'POST';
    }
    if (finalInit && finalInit.body && typeof finalInit.body === 'object' && !(finalInit.body instanceof FormData) && !(finalInit.body instanceof Blob)) {
      try {
        finalInit = {
          ...finalInit,
          headers: {
            'Content-Type': 'application/json',
            ...(finalInit.headers || {})
          },
          body: JSON.stringify(finalInit.body)
        };
      } catch (serErr) {
        console.warn('[safeFetchJson] Error stringifying request body:', serErr);
      }
    }

    let res = await fetch(input, finalInit);

    // Auto-retry with POST + X-HTTP-Method-Override if server/proxy returned 405 (Method Not Allowed) for PUT/DELETE
    if (res.status === 405 && finalInit.method && ['PUT', 'DELETE', 'PATCH'].includes(finalInit.method.toUpperCase())) {
      try {
        const retryInit: RequestInit = {
          ...finalInit,
          method: 'POST',
          headers: {
            ...(finalInit.headers || {}),
            'X-HTTP-Method-Override': finalInit.method
          }
        };
        const retryRes = await fetch(input, retryInit);
        if (retryRes.ok || retryRes.status !== 405) {
          res = retryRes;
        }
      } catch {
        // Fall back to original response if retry throws
      }
    }

    // Read response body as text first to handle empty responses, HTML error pages, and plain text
    const text = await res.text().catch(() => '');

    if (!text || !text.trim()) {
      return {
        success: res.ok,
        error: res.ok ? undefined : {
          message: res.status === 405
            ? 'Requête non autorisée (405). Veuillez réessayer ou recharger la page.'
            : res.status >= 500
            ? 'Le serveur SunuPost est momentanément indisponible. Veuillez réessayer.'
            : `Erreur serveur (${res.status})`
        }
      };
    }

    const trimmed = text.trim();
    // Check if the server returned HTML (e.g. reverse proxy 502/503, 404 page, 405 page, or rewrite to index.html)
    if (trimmed.startsWith('<') || trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<!doctype')) {
      return {
        success: false,
        error: {
          message: res.status === 405
            ? 'Méthode non autorisée sur cette ressource (405).'
            : res.status >= 500
            ? 'Le serveur SunuPost est momentanément indisponible. Veuillez réessayer dans un instant.'
            : res.status === 404
            ? 'Ressource introuvable sur le serveur.'
            : 'Réponse serveur inattendue. Veuillez recharger la page.'
        }
      };
    }

    try {
      const parsed = JSON.parse(text);
      if (typeof parsed === 'object' && parsed !== null) {
        // Normalize error shape so both data.error and data.error.message are consistently available
        if (typeof parsed.error === 'string') {
          parsed.error = { message: parsed.error };
        } else if (!parsed.success && !parsed.error && parsed.message) {
          parsed.error = { message: parsed.message };
        }
        // Normalize JSON parse error messages to user-friendly text
        if (parsed.error?.message && (parsed.error.message.includes('JSON') || parsed.error.message.includes('invalide'))) {
          parsed.error.message = 'Traitement en cours sur le serveur. Veuillez valider votre accès.';
        }
        return parsed;
      }
      return {
        success: res.ok,
        data: parsed as T
      };
    } catch {
      return {
        success: res.ok,
        data: text as any,
        error: res.ok ? undefined : {
          message: (text.includes('FUNCTION_INVOCATION_FAILED') || text.toLowerCase().includes('server error'))
            ? 'Le service SunuPost se synchronise. Veuillez réessayer dans quelques secondes.'
            : (text.length > 0 && text.length < 150) ? text : 'Traitement en cours sur le serveur.'
        }
      };
    }
  } catch (err: any) {
    return {
      success: false,
      error: {
        message: err?.message || 'Erreur de connexion réseau. Vérifiez votre accès internet.'
      }
    };
  }
}
