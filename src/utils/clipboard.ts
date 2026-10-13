/**
 * Universal Mobile & Desktop 1-Click Clipboard Copy Utility
 * Provides robust fallback for mobile Safari, Chrome Android, and iframes.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  // 1. Try modern Async Clipboard API
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Failed or blocked in iframe, try fallback
    }
  }

  // 2. Mobile-compatible fallback using a temporary textarea
  if (typeof document !== 'undefined') {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      // Prevent zooming on iOS
      textArea.style.fontSize = '16px';
      textArea.style.position = 'fixed';
      textArea.style.top = '-9999px';
      textArea.style.left = '-9999px';
      textArea.setAttribute('readonly', '');
      document.body.appendChild(textArea);

      // Range selection for iOS Safari
      const isIOS = navigator.userAgent.match(/ipad|ipod|iphone/i);
      if (isIOS) {
        const range = document.createRange();
        range.selectNodeContents(textArea);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
        textArea.setSelectionRange(0, 999999);
      } else {
        textArea.select();
      }

      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    } catch (fallbackErr) {
      console.warn('[Clipboard] Fallback copy failed:', fallbackErr);
      return false;
    }
  }

  return false;
}
