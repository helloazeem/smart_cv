import { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { StaticCVProvider } from '../context/CVContext';
import { TEMPLATE_META } from '../templates/Templates';
import {
  exportElementToPdfBlob,
  buildSafeFilename,
  downloadBlob,
  downloadPdfsAsZip,
} from '../utils/pdfExporter';

const waitFrames = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 140)))
  );

const OffscreenCVExporter = forwardRef(function OffscreenCVExporter(_, ref) {
  const hostRef = useRef(null);
  const pageCountRef = useRef(1);

  const [renderJob, setRenderJob] = useState(null);
  const [toast, setToast] = useState(null); // { type: 'loading'|'done'|'error', text }

  const captureSingleJob = async (job) => {
    pageCountRef.current = 1;
    setRenderJob(job);
    await waitFrames();

    // Wait for any <img> inside the offscreen CV to finish loading
    const imgs = hostRef.current?.querySelectorAll('img') || [];
    await Promise.all(
      Array.from(imgs).map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              img.onload = res;
              img.onerror = res;
              setTimeout(res, 1500);
            })
      )
    );
    await waitFrames();

    const a4Node = hostRef.current?.firstElementChild;
    if (!a4Node) throw new Error('Could not mount offscreen CV for export.');
    const blob = await exportElementToPdfBlob(a4Node, pageCountRef.current);
    return blob;
  };

  useImperativeHandle(ref, () => ({
    async exportSingleCV({ data, templateIndex = 0, fitMode = 'auto-1page', filename = null }) {
      const targetName = filename || buildSafeFilename(data);
      setToast({ type: 'loading', text: `Generating ${targetName}...` });
      try {
        const blob = await captureSingleJob({ data, templateIndex, fitMode });
        downloadBlob(blob, targetName);
        setToast({ type: 'done', text: `Downloaded ${targetName}` });
        setTimeout(() => setToast(null), 2600);
      } catch (err) {
        setToast({ type: 'error', text: err.message || 'PDF export failed.' });
        setTimeout(() => setToast(null), 4000);
      } finally {
        setRenderJob(null);
      }
    },

    async exportBatchAsZip(records = []) {
      if (!records.length) return;
      setToast({ type: 'loading', text: `Preparing ${records.length} PDFs...` });
      const pdfEntries = [];
      try {
        for (let i = 0; i < records.length; i++) {
          const rec = records[i];
          setToast({
            type: 'loading',
            text: `Generating PDF ${i + 1} of ${records.length}: ${rec.candidateName || 'CV'}...`,
          });
          const blob = await captureSingleJob({
            data: rec.data,
            templateIndex: typeof rec.templateIndex === 'number' ? rec.templateIndex : 0,
            fitMode: rec.fitMode || 'auto-1page',
          });
          pdfEntries.push({
            filename: buildSafeFilename(rec.data, i),
            blob,
          });
        }
        setToast({ type: 'loading', text: 'Packaging ZIP archive...' });
        await downloadPdfsAsZip(pdfEntries);
        setToast({ type: 'done', text: `Downloaded ${pdfEntries.length} CVs in ZIP!` });
        setTimeout(() => setToast(null), 3200);
      } catch (err) {
        setToast({ type: 'error', text: err.message || 'Bulk ZIP export failed.' });
        setTimeout(() => setToast(null), 4000);
      } finally {
        setRenderJob(null);
      }
    },
  }));

  const ActiveComponent =
    renderJob !== null
      ? (TEMPLATE_META[renderJob.templateIndex] || TEMPLATE_META[0]).component
      : null;

  return (
    <>
      {/* Hidden Offscreen Render Host */}
      {renderJob && ActiveComponent && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-12000px',
            top: 0,
            width: '210mm',
            pointerEvents: 'none',
            zIndex: -1,
            background: '#ffffff',
          }}
        >
          <div ref={hostRef}>
            <StaticCVProvider
              data={renderJob.data}
              fitMode={renderJob.fitMode}
              onPageStats={(stats) => {
                if (stats?.pageCount) pageCountRef.current = stats.pageCount;
              }}
            >
              <ActiveComponent />
            </StaticCVProvider>
          </div>
        </div>
      )}

      {/* Export Progress Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] print:hidden flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900/95 backdrop-blur-xl border border-white/15 shadow-2xl text-xs font-semibold text-white">
          {toast.type === 'loading' && <Loader2 size={15} className="animate-spin text-indigo-400" />}
          {toast.type === 'done' && <CheckCircle2 size={15} className="text-emerald-400" />}
          {toast.type === 'error' && <AlertCircle size={15} className="text-red-400" />}
          <span>{toast.text}</span>
        </div>
      )}
    </>
  );
});

export default OffscreenCVExporter;
