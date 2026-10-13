/**
 * Validation et formatage stricts des numéros de téléphone du Sénégal.
 * Opérateurs mobiles reconnus :
 * - Orange : 77, 78
 * - Free : 76
 * - Expresso : 70
 * - Promobile : 75
 */

export const SENEGAL_MOBILE_PREFIXES = ['70', '75', '76', '77', '78'];

export interface PhoneValidationResult {
  isValid: boolean;
  rawDigits: string;
  normalized: string; // Ex: +221 77 123 45 67
  operator?: 'Orange' | 'Free' | 'Expresso' | 'Promobile';
  errorMessage?: string;
}

export function validateSenegalPhone(phone: string): PhoneValidationResult {
  if (!phone || typeof phone !== 'string') {
    return {
      isValid: false,
      rawDigits: '',
      normalized: '',
      errorMessage: 'Veuillez renseigner votre numéro de téléphone.'
    };
  }

  // Extract all digits
  const allDigits = phone.replace(/\D/g, '');

  let local9Digits = allDigits;
  if (allDigits.startsWith('221') && allDigits.length === 12) {
    local9Digits = allDigits.slice(3);
  } else if (allDigits.startsWith('00221') && allDigits.length === 14) {
    local9Digits = allDigits.slice(5);
  }

  if (local9Digits.length === 0) {
    return {
      isValid: false,
      rawDigits: allDigits,
      normalized: '',
      errorMessage: 'Veuillez saisir un numéro de téléphone mobile au Sénégal.'
    };
  }

  if (local9Digits.length !== 9) {
    return {
      isValid: false,
      rawDigits: allDigits,
      normalized: phone,
      errorMessage: `Numéro incomplet : un numéro sénégalais comporte exactement 9 chiffres (ex: 77 123 45 67). Vous en avez saisi ${local9Digits.length}.`
    };
  }

  const prefix = local9Digits.slice(0, 2);
  if (!SENEGAL_MOBILE_PREFIXES.includes(prefix)) {
    return {
      isValid: false,
      rawDigits: allDigits,
      normalized: phone,
      errorMessage: `Préfixe invalide (${prefix}). Les numéros valides au Sénégal commencent par 77, 78 (Orange), 76 (Free), 70 (Expresso) ou 75 (Promobile).`
    };
  }

  let operator: 'Orange' | 'Free' | 'Expresso' | 'Promobile' = 'Orange';
  if (prefix === '77' || prefix === '78') operator = 'Orange';
  else if (prefix === '76') operator = 'Free';
  else if (prefix === '70') operator = 'Expresso';
  else if (prefix === '75') operator = 'Promobile';

  const normalized = `+221 ${local9Digits.slice(0, 2)} ${local9Digits.slice(2, 5)} ${local9Digits.slice(5, 7)} ${local9Digits.slice(7, 9)}`;

  return {
    isValid: true,
    rawDigits: allDigits,
    normalized,
    operator
  };
}

export function formatSenegalPhone(phone: string): string {
  const result = validateSenegalPhone(phone);
  return result.isValid ? result.normalized : phone;
}
