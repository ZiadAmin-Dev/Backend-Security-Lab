/**
 * Delivery headers decide whether a stored file becomes executable in your
 * origin. An uploaded HTML file served as `text/html` can script against the
 * application's cookies. Force a download, send a type derived from inspected
 * content, and refuse types the application does not serve.
 *
 * `Content-Disposition: attachment` tells the browser to save rather than
 * render. The filename in that header must be sanitised — CRLF there can
 * inject headers, and a path separator or quote can confuse a browser.
 */

const MIME_TYPES: Readonly<Record<string, string>> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  pdf: 'application/pdf',
};

export function safeDownloadName(name: string): string {
  // Bounded, single line, no path separators, quotes or control characters.
  return name
    .replace(/[\r\n\u0000-\u001f/\\:"']/g, '_')
    .slice(0, 100);
}

export function mimeFor(detectedType: string | null): string | null {
  // Null means "do not serve this file". Never fall back to the client's type.
  return detectedType === null ? null : MIME_TYPES[detectedType] ?? null;
}

export function deliveryHeaders(detectedType: string | null, filename: string, privateFile: boolean): Record<string, string> {
  const contentType = mimeFor(detectedType);
  if (contentType === null) throw new Error('Unsupported file type');
  return {
    'Content-Type': contentType,
    'Content-Disposition': `attachment; filename="${safeDownloadName(filename)}"`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': privateFile ? 'private, no-store' : 'public, max-age=60',
  };
}
