import { LibraryPdfResource } from '../types';

/**
 * Generates a crisp, print-optimized PDF-ready study sheet and opens the
 * browser print dialog ("Save as PDF"). Zero external runtime dependency or fake links!
 */
export function downloadStudySheetPdf(resource: LibraryPdfResource) {
  const sectionsHtml = (resource.sections ?? [])
    .map(
      (sec) => `
      <div class="section">
        <h2>${sec.heading}</h2>
        <ul>
          ${sec.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
      </div>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${resource.title} — BANKPREP by Pankaj Bora</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, sans-serif; color: #0f172a; margin: 36px; line-height: 1.55; }
    .brand { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #7c3aed; padding-bottom: 14px; margin-bottom: 24px; }
    .brand h1 { margin: 0; font-size: 24px; color: #1e1b4b; }
    .meta { font-size: 12px; color: #475569; margin-top: 4px; }
    .badge { background: #ede9fe; color: #6d28d9; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .section { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; margin-bottom: 16px; page-break-inside: avoid; }
    .section h2 { margin: 0 0 10px; font-size: 15px; color: #2563eb; }
    ul { margin: 0; padding-left: 18px; }
    li { margin-bottom: 6px; font-size: 13px; }
    .footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
    @media print { body { margin: 20px; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="brand">
    <div>
      <h1>${resource.title}</h1>
      <div class="meta">${resource.description}</div>
    </div>
    <span class="badge">BANKPREP BY PANKAJ BORA</span>
  </div>
  ${sectionsHtml}
  <div class="footer">
    <span>Source: ${resource.sourceNote}</span>
    <span>Last updated: ${resource.lastUpdated} • Save as PDF via Print Dialog</span>
  </div>
  <div class="no-print" style="margin-top:20px; text-align:center;">
    <button onclick="window.print()" style="background:#7c3aed;color:#fff;border:none;padding:10px 22px;border-radius:10px;font-weight:700;cursor:pointer;">Print / Save as PDF</button>
  </div>
  <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}
