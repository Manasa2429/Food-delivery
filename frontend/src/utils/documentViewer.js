/**
 * Safely opens and displays a document (PDF or Image, including Base64 Data URLs and remote URLs)
 * in a new browser tab.
 *
 * Browsers (especially Google Chrome) disallow top-frame navigations to `data:application/pdf`
 * URLs for security reasons, resulting in a blank/dark tab with "Untitled".
 * This helper converts base64 Data URLs into a Blob and renders them within a clean viewer document
 * so Chrome's native PDF/image engine displays them reliably.
 */
export const openPdfOrDocument = (url, title = 'Document Preview') => {
  if (!url) {
    alert('No document attached.');
    return;
  }

  // Handle Base64 Data URLs (e.g., data:application/pdf;base64,... or data:image/png;base64,...)
  if (typeof url === 'string' && url.startsWith('data:')) {
    try {
      const parts = url.split(',');
      const mimeMatch = parts[0].match(/:(.*?);/);
      const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
      const cleanBase64 = (parts[1] || '').replace(/\s/g, '');

      const binaryString = atob(cleanBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const blob = new Blob([bytes], { type: mime });
      const blobUrl = URL.createObjectURL(blob);
      const isImage = mime.includes('image') || mime.startsWith('image/');

      const newWindow = window.open('', '_blank');
      if (newWindow) {
        newWindow.document.open();
        newWindow.document.write(`
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>${escapeHtml(title)}</title>
              <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                html, body { width: 100%; height: 100%; overflow: hidden; background-color: #1e1e1e; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
                iframe { width: 100%; height: 100%; border: none; display: block; }
                .img-wrap { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #0f0f10; }
                img { max-width: 100%; max-height: 100%; object-fit: contain; }
              </style>
            </head>
            <body>
              ${
                isImage
                  ? `<div class="img-wrap"><img src="${blobUrl}" alt="${escapeHtml(title)}" /></div>`
                  : `<iframe src="${blobUrl}" title="${escapeHtml(title)}"></iframe>`
              }
            </body>
          </html>
        `);
        newWindow.document.close();
        return;
      } else {
        // Fallback: If popup blocker blocked window.open(''), click a virtual anchor
        const fallbackAnchor = document.createElement('a');
        fallbackAnchor.href = blobUrl;
        fallbackAnchor.target = '_blank';
        fallbackAnchor.rel = 'noopener noreferrer';
        document.body.appendChild(fallbackAnchor);
        fallbackAnchor.click();
        document.body.removeChild(fallbackAnchor);
        return;
      }
    } catch (err) {
      console.error('Failed to open base64 document as blob:', err);
    }
  }

  // Standard HTTP / HTTPS URL
  window.open(url, '_blank', 'noopener,noreferrer');
};

const escapeHtml = (str) => {
  if (!str) return 'Document Preview';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};
