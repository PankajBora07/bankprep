import { LibraryPdfResource } from '../types';

/**
 * Strictly escapes HTML special characters so dynamic user/admin text
 * can NEVER execute scripts or inject markup into exported study sheets.
 */
export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Builds a fully escaped, print-ready HTML document for a study resource.
 * Exported for automated XSS security testing.
 */
export function buildSafePdfHtml(resource: LibraryPdfResource): string {
  const safeTitle = escapeHtml(resource.title);
  const safeDesc = escapeHtml(resource.description);
  const safeSource = escapeHtml(resource.sourceNote);
  const safeUpdated = escapeHtml(resource.lastUpdated);

  const sectionsHtml = (resource.sections ?? [])
    .map((sec) => {
      const safeHeading = escapeHtml(sec.heading);
      const itemsHtml = (sec.bullets ?? [])
        .map((b) => `<li>${escapeHtml(b)}</li>`)
        .join('');
      return `
      <section class="section">
        <h2>${safeHeading}</h2>
        <ul>${itemsHtml}</ul>
      </section>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />
  <title>${safeTitle} — BANKPREP by Pankaj Bora</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, sans-serif; color: #0f172a; margin: 36px; line-height: 1.55; }
    .brand { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 3px solid #7c3aed; padding-bottom: 14px; margin-bottom: 24px; }
    .brand h1 { margin: 0; font-size: 24px; color: #1e1b4b; }
    .meta { font-size: 12px; color: #475569; margin-top: 4px; }
    .badge { background: #ede9fe; color: #6d28d9; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .section { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; margin-bottom: 16px; page-break-inside: avoid; }
    .section h2 { margin: 0 0 10px; font-size: 15px; color: #2563eb; }
    ul { margin: 0; padding-left: 18px; }
    li { margin-bottom: 6px; font-size: 13px; }
    .footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <div class="brand">
    <div>
      <h1>${safeTitle}</h1>
      <div class="meta">${safeDesc}</div>
    </div>
    <span class="badge">BANKPREP BY PANKAJ BORA</span>
  </div>
  ${sectionsHtml}
  <div class="footer">
    <span>Source: ${safeSource}</span>
    <span>Last updated: ${safeUpdated} • Save as PDF via Print Dialog</span>
  </div>
</body>
</html>`;
}

/**
 * Prints a study sheet safely via a sandboxed hidden iframe (zero document.write(),
 * zero popup blockers, strict CSP default-src 'none', and all text HTML-escaped).
 */
export function downloadStudySheetPdf(resource: LibraryPdfResource): boolean {
  if (typeof document === 'undefined') return false;
  const html = buildSafePdfHtml(resource);

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.setAttribute('sandbox', 'allow-modals allow-same-origin');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.srcdoc = html;

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // Fallback: open safe Blob URL if printing from iframe is blocked
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    } finally {
      cleanup();
    }
  };

  document.body.appendChild(iframe);
  return true;
}
