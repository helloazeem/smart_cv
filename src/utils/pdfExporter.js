import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

export function buildSafeFilename(cvData, index = null) {
  const rawName = (cvData?.personal?.name || 'Candidate').trim();
  const rawTitle = (cvData?.personal?.title || 'CV').split('·')[0].trim();
  const sanitize = (str) =>
    str
      .replace(/[^a-zA-Z0-9\s_-]/g, '')
      .replace(/\s+/g, '_')
      .slice(0, 36);

  const prefix = index !== null ? `${String(index + 1).padStart(2, '0')}_` : '';
  return `${prefix}${sanitize(rawName)}_${sanitize(rawTitle)}_CV.pdf`;
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Captures a rendered A4Page DOM element into a crisp multi-page-safe A4 PDF Blob.
 * Uses html-to-image (native browser SVG/CSS engine) so Tailwind v4 oklch() colors render cleanly.
 */
export async function exportElementToPdfBlob(element, pageCount = 1) {
  if (!element) throw new Error('No CV element available for PDF export.');

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = await toCanvas(element, {
    pixelRatio: 2.2,
    backgroundColor: '#ffffff',
    cacheBust: true,
    skipAutoScale: true,
    filter: (node) => {
      if (node?.dataset?.exportIgnore === 'true') return false;
      if (node?.classList?.contains?.('print:hidden')) return false;
      return true;
    },
  });

  const safePages = Math.max(1, pageCount);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  if (safePages === 1) {
    const imgData = canvas.toDataURL('image/jpeg', 0.94);
    pdf.addImage(imgData, 'JPEG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST');
    return pdf.output('blob');
  }

  // Multi-page: slice the captured canvas cleanly into exact A4 pages
  const sliceHeightPx = Math.floor(canvas.height / safePages);
  const sliceCanvas = document.createElement('canvas');
  sliceCanvas.width = canvas.width;
  sliceCanvas.height = sliceHeightPx;
  const ctx = sliceCanvas.getContext('2d');

  for (let p = 0; p < safePages; p++) {
    if (p > 0) pdf.addPage();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    ctx.drawImage(
      canvas,
      0,
      p * sliceHeightPx,
      canvas.width,
      sliceHeightPx,
      0,
      0,
      sliceCanvas.width,
      sliceHeightPx
    );
    const imgData = sliceCanvas.toDataURL('image/jpeg', 0.94);
    pdf.addImage(imgData, 'JPEG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST');
  }

  return pdf.output('blob');
}

/**
 * Packages an array of { filename, blob } PDFs into a single downloadable .zip file.
 */
export async function downloadPdfsAsZip(pdfEntries, zipName = null) {
  const zip = new JSZip();
  const usedNames = new Set();

  for (const entry of pdfEntries) {
    let name = entry.filename || 'CV.pdf';
    if (usedNames.has(name)) {
      name = name.replace(/\.pdf$/i, `_${Date.now().toString().slice(-4)}.pdf`);
    }
    usedNames.add(name);
    zip.file(name, entry.blob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const dateStr = new Date().toISOString().slice(0, 10);
  downloadBlob(zipBlob, zipName || `SmartCV_Batch_${dateStr}.zip`);
}
