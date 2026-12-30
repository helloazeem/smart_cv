import { useState, useRef } from 'react';
import {
  Layers,
  UploadCloud,
  Plus,
  Trash2,
  Sparkles,
  Download,
  FileArchive,
  CheckCircle2,
  AlertCircle,
  Loader2,
  SlidersHorizontal,
  Eye,
  FileText,
  Camera,
  FolderPlus,
  Shuffle,
  Globe,
} from 'lucide-react';
import { useCV } from '../context/CVContext';
import { JOB_CATEGORIES, TARGET_REGIONS } from '../data/jobCategories';
import { TEMPLATE_META } from '../templates/Templates';
import TemplateSidePicker from './TemplateSidePicker';
import {
  groupFilesIntoBulkRows,
  createEmptyBulkRow,
} from '../utils/bulkFileGrouper';
import {
  extractCVFromInputs,
  detectPortraitBox,
  fileToDataUrl,
} from '../services/aiExtractor';
import {
  loadImageElement,
  createSmallPreviewDataUrl,
  computeSmartCropParams,
  renderProcessedPhoto,
  cropRegionFromImage,
} from '../utils/photoProcessor';

export default function BulkGenerateView({
  onEditSavedCV,
  onPreviewSavedCV,
  onDownloadSingle,
  onDownloadZip,
}) {
  const { saveBulkCVRecord, savedCVs } = useCV();
  const bulkInputRef = useRef(null);

  const [rows, setRows] = useState([]);
  const [defaultCategoryId, setDefaultCategoryId] = useState('warehouse');
  const [defaultCustomCategory, setDefaultCustomCategory] = useState('');
  const [targetRegionId, setTargetRegionId] = useState('europe');
  const [defaultTemplateIndex, setDefaultTemplateIndex] = useState(0);
  const [autoRotateTemplates, setAutoRotateTemplates] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [progressText, setProgressText] = useState('');

  const handleBulkFilesDrop = (fileList) => {
    if (!fileList?.length) return;
    setRows((prev) => groupFilesIntoBulkRows(Array.from(fileList), prev));
  };

  const updateRow = (rowId, patch) => {
    setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, ...patch } : r)));
  };

  const removeRow = (rowId) => {
    setRows((prev) => prev.filter((r) => r.id !== rowId));
  };

  const handleAddEmptyRow = () => {
    setRows((prev) => [...prev, createEmptyBulkRow(prev.length + 1)]);
  };

  const processSingleRow = async (row, rowIndex) => {
    updateRow(row.id, { status: 'processing', stageText: 'Starting...', error: '' });

    try {
      const effectiveCategoryId = row.categoryId || defaultCategoryId;
      const effectiveCustomCategory = row.customCategory || defaultCustomCategory;
      const catObj = JOB_CATEGORIES.find((c) => c.id === effectiveCategoryId);
      const categoryLabel = effectiveCustomCategory.trim() || catObj?.label || 'General Worker';

      // 1. Extract CV from passport + supporting certificates
      const result = await extractCVFromInputs({
        passportFile: row.passportFile,
        supportingFiles: row.supportingFiles || [],
        categoryId: effectiveCategoryId,
        customCategory: effectiveCustomCategory,
        targetRegionId,
        quickInputs: {},
        onStage: (msg) => updateRow(row.id, { stageText: msg }),
      });

      // 2. Process photo: ALWAYS prefer separately uploaded photo; only fall back to passport crop if none uploaded
      let finalPhotoUrl = null;
      if (row.photoFile) {
        updateRow(row.id, { stageText: 'Auto-resizing uploaded photo (35×45mm)...' });
        const rawPhotoUrl = await fileToDataUrl(row.photoFile);
        try {
          const img = await loadImageElement(rawPhotoUrl);
          const small = await createSmallPreviewDataUrl(rawPhotoUrl, 512);
          const box = await detectPortraitBox(small);
          const params = computeSmartCropParams(img.naturalWidth, img.naturalHeight, box, 'passport');
          finalPhotoUrl = await renderProcessedPhoto(rawPhotoUrl, {
            presetId: 'passport',
            zoom: params.zoom,
            offsetX: params.offsetX,
            offsetY: params.offsetY,
          });
        } catch {
          finalPhotoUrl = await renderProcessedPhoto(rawPhotoUrl, { presetId: 'passport' });
        }
      } else if (result.passportPhotoBox && row.passportFile?.type?.startsWith('image/')) {
        updateRow(row.id, { stageText: 'Extracting portrait from passport...' });
        try {
          const ppDataUrl = await fileToDataUrl(row.passportFile);
          const cropped = await cropRegionFromImage(ppDataUrl, result.passportPhotoBox);
          finalPhotoUrl = await renderProcessedPhoto(cropped, { presetId: 'passport' });
        } catch {
          // Non-fatal
        }
      }

      // 3. Determine template index
      const chosenTemplateIndex =
        typeof row.templateIndex === 'number'
          ? row.templateIndex
          : autoRotateTemplates
          ? (defaultTemplateIndex + rowIndex) % TEMPLATE_META.length
          : defaultTemplateIndex;

      // 4. Build normalized CV data & save to IndexedDB
      const enabledDetails = (result.passportFields || [])
        .filter((pf) => pf.enabled)
        .map(({ id, label, value }) => ({ id, label, value }));

      const cvData = {
        personal: {
          name: result.personal?.name || row.label,
          title: result.personal?.title || categoryLabel,
          summary: result.personal?.summary || '',
          photoUrl: finalPhotoUrl || '',
        },
        contact: result.contact || [],
        skills: result.skills || [],
        competencies: result.competencies || [],
        languages: result.languages || [],
        personalDetails: enabledDetails,
        experience: result.experience || [],
        education: result.education || [],
      };

      const savedRecord = await saveBulkCVRecord({
        cvData,
        cvPassportFields: result.passportFields || [],
        templateIndex: chosenTemplateIndex,
        cvFitMode: 'auto-1page',
        categoryLabel,
      });

      updateRow(row.id, {
        status: 'done',
        stageText: 'Saved to library',
        savedCvId: savedRecord.id,
        templateIndex: chosenTemplateIndex,
      });
      return savedRecord;
    } catch (err) {
      updateRow(row.id, {
        status: 'error',
        stageText: '',
        error: err.message || 'Generation failed',
      });
      return null;
    }
  };

  const handleGenerateAll = async () => {
    const pendingRows = rows.filter(
      (r) => r.status !== 'done' && (r.passportFile || r.supportingFiles?.length > 0)
    );
    if (!pendingRows.length) return;

    setIsRunning(true);
    let completed = 0;

    for (let i = 0; i < pendingRows.length; i++) {
      const row = pendingRows[i];
      const overallIdx = rows.findIndex((r) => r.id === row.id);
      setProgressText(`Generating ${i + 1} of ${pendingRows.length}: ${row.label}...`);
      await processSingleRow(row, overallIdx >= 0 ? overallIdx : i);
      completed++;
      // Gentle pacing to avoid API rate limits
      if (i < pendingRows.length - 1) {
        await new Promise((res) => setTimeout(res, 350));
      }
    }

    setProgressText(`Finished ${completed} CV${completed === 1 ? '' : 's'}!`);
    setIsRunning(false);
  };

  const completedRecords = rows
    .filter((r) => r.status === 'done' && r.savedCvId)
    .map((r) => savedCVs.find((c) => c.id === r.savedCvId))
    .filter(Boolean);

  const readyCount = rows.filter(
    (r) => r.status !== 'done' && (r.passportFile || r.supportingFiles?.length > 0)
  ).length;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-7 pb-20 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 text-[11px] font-semibold mb-1.5">
            <Layers size={12} />
            Batch Recruitment Studio
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Bulk CV Generator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Drop multiple passports, photos &amp; certificates at once, preview your template side-by-side, generate all CVs, and download in 1 click.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {completedRecords.length > 0 && (
            <button
              type="button"
              onClick={() => onDownloadZip(completedRecords)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.3)] cursor-pointer"
            >
              <FileArchive size={15} />
              Download All ZIP ({completedRecords.length})
            </button>
          )}
          <button
            type="button"
            disabled={isRunning || readyCount === 0}
            onClick={handleGenerateAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 text-white text-xs sm:text-sm font-bold shadow-[0_0_22px_rgba(79,70,229,0.45)] disabled:opacity-50 cursor-pointer"
          >
            {isRunning ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                {progressText || 'Generating...'}
              </>
            ) : (
              <>
                <Sparkles size={15} />
                Generate All ({readyCount})
              </>
            )}
          </button>
        </div>
      </div>

      {/* TOP SETUP GRID: Batch Settings + Live Template Side Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Batch Job Category & Smart Dropzone (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Smart Multi-File Dropzone */}
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <UploadCloud size={15} className="text-indigo-400" />
                1. Drop Multiple Files (Auto-Group)
              </h2>
              <button
                type="button"
                onClick={handleAddEmptyRow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Plus size={12} /> Add Row
              </button>
            </div>

            <div
              onClick={() => bulkInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleBulkFilesDrop(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-slate-700 hover:border-indigo-400 hover:bg-indigo-500/5 rounded-xl p-5 text-center transition-all cursor-pointer"
            >
              <UploadCloud size={24} className="mx-auto text-indigo-400 mb-2" />
              <p className="text-xs font-bold text-slate-200">
                Drop passports, photos &amp; certificates together
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Files with matching prefixes (e.g. &ldquo;01 Name Passport.jpg&rdquo;, &ldquo;01 Name Photo.jpg&rdquo;) auto-pair into candidate rows.
              </p>
            </div>

            <input
              ref={bulkInputRef}
              type="file"
              multiple
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => {
                handleBulkFilesDrop(e.target.files);
                e.target.value = '';
              }}
            />
          </div>

          {/* Default Job Category & Destination */}
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3.5">
            <h2 className="text-sm font-bold text-white">
              2. Default Job Category &amp; Destination
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {JOB_CATEGORIES.map((cat) => {
                const active = defaultCategoryId === cat.id && !defaultCustomCategory.trim();
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setDefaultCategoryId(cat.id);
                      setDefaultCustomCategory('');
                    }}
                    className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-500/25 border-indigo-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-400 mb-1">
                  Or Custom Category
                </label>
                <input
                  type="text"
                  value={defaultCustomCategory}
                  onChange={(e) => setDefaultCustomCategory(e.target.value)}
                  placeholder="e.g. Forklift Driver..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-white/10 text-xs text-white focus:border-indigo-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-slate-400 mb-1 flex items-center gap-1">
                  <Globe size={10} /> Destination
                </label>
                <select
                  value={targetRegionId}
                  onChange={(e) => setTargetRegionId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none"
                >
                  {TARGET_REGIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Template Selector with LIVE SCALED SIDE PREVIEW (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">
                3. Choose Template (Live Side Preview)
              </h2>
              <p className="text-[11px] text-slate-400">
                Hover or click any template to inspect its print-clean A4 layout live
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAutoRotateTemplates((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
                autoRotateTemplates
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Shuffle size={12} />
              Auto-Rotate Templates: {autoRotateTemplates ? 'ON' : 'OFF'}
            </button>
          </div>

          <TemplateSidePicker
            selectedIndex={defaultTemplateIndex}
            onSelect={setDefaultTemplateIndex}
          />
        </div>
      </div>

      {/* CANDIDATE QUEUE LIST */}
      <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">
            Candidate Queue ({rows.length})
          </h2>
          <button
            type="button"
            onClick={handleAddEmptyRow}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus size={13} /> Add Candidate Row
          </button>
        </div>

        {rows.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-xl">
            No candidates queued yet. Drop passports &amp; photos above or click{' '}
            <strong className="text-white">+ Add Candidate Row</strong>.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((row, idx) => {
              const savedRec = row.savedCvId
                ? savedCVs.find((c) => c.id === row.savedCvId)
                : null;
              return (
                <div
                  key={row.id}
                  className="p-3.5 rounded-xl bg-slate-950/80 border border-white/10 flex flex-col lg:flex-row lg:items-center gap-3.5"
                >
                  {/* Candidate Label & Status */}
                  <div className="flex items-center gap-2.5 lg:w-48 shrink-0">
                    <span className="w-6 h-6 rounded-full bg-white/10 text-[11px] font-bold flex items-center justify-center text-slate-300 shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) => updateRow(row.id, { label: e.target.value })}
                        className="w-full bg-transparent text-xs font-bold text-white focus:outline-none truncate"
                      />
                      <div className="text-[10px] mt-0.5 flex items-center gap-1">
                        {row.status === 'processing' && (
                          <span className="text-indigo-300 flex items-center gap-1">
                            <Loader2 size={10} className="animate-spin" />
                            {row.stageText || 'Processing...'}
                          </span>
                        )}
                        {row.status === 'done' && (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 size={10} /> Saved to library
                          </span>
                        )}
                        {row.status === 'error' && (
                          <span className="text-red-400 flex items-center gap-1 truncate">
                            <AlertCircle size={10} /> {row.error}
                          </span>
                        )}
                        {row.status === 'ready' && (
                          <span className="text-slate-500">Ready</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* File Slots: Passport, Photo, Certificates */}
                  <div className="flex flex-wrap items-center gap-2 flex-1">
                    {/* Passport Slot */}
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] cursor-pointer">
                      <FileText size={12} className={row.passportFile ? 'text-emerald-400' : 'text-slate-400'} />
                      <span className="max-w-[110px] truncate text-slate-200">
                        {row.passportFile ? row.passportFile.name : '+ Passport'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            updateRow(row.id, {
                              passportFile: f,
                              passportPreviewUrl: f.type.startsWith('image/')
                                ? URL.createObjectURL(f)
                                : null,
                            });
                          }
                        }}
                      />
                    </label>

                    {/* Photo Slot */}
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] cursor-pointer">
                      {row.photoPreviewUrl ? (
                        <img
                          src={row.photoPreviewUrl}
                          alt="Photo"
                          className="w-4 h-5 rounded-[2px] object-cover object-top"
                        />
                      ) : (
                        <Camera size={12} className="text-slate-400" />
                      )}
                      <span className="max-w-[100px] truncate text-slate-200">
                        {row.photoFile ? row.photoFile.name : '+ Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            updateRow(row.id, {
                              photoFile: f,
                              photoPreviewUrl: URL.createObjectURL(f),
                            });
                          }
                        }}
                      />
                    </label>

                    {/* Certificates Slot */}
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] cursor-pointer">
                      <FolderPlus
                        size={12}
                        className={row.supportingFiles?.length ? 'text-purple-400' : 'text-slate-400'}
                      />
                      <span className="text-slate-200">
                        {row.supportingFiles?.length
                          ? `${row.supportingFiles.length} Cert(s)`
                          : '+ Certs'}
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length) {
                            updateRow(row.id, {
                              supportingFiles: [...(row.supportingFiles || []), ...files],
                            });
                          }
                        }}
                      />
                    </label>

                    {/* Per-row Category Override */}
                    <select
                      value={row.categoryId}
                      onChange={(e) => updateRow(row.id, { categoryId: e.target.value })}
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-[11px] text-slate-300 focus:outline-none"
                    >
                      <option value="">Default Category</option>
                      {JOB_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>

                    {/* Per-row Template Override */}
                    <select
                      value={row.templateIndex === null ? '' : row.templateIndex}
                      onChange={(e) =>
                        updateRow(row.id, {
                          templateIndex: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-[11px] text-slate-300 focus:outline-none"
                    >
                      <option value="">
                        {autoRotateTemplates ? 'Auto-Rotate' : 'Default Template'}
                      </option>
                      {TEMPLATE_META.map((t, tIdx) => (
                        <option key={t.id} value={tIdx}>
                          {t.number} · {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {savedRec && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditSavedCV(savedRec)}
                          title="Edit Details"
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white cursor-pointer"
                        >
                          <SlidersHorizontal size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewSavedCV(savedRec)}
                          title="Preview & Print"
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white cursor-pointer"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadSingle(savedRec)}
                          title="1-Click Download PDF"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 text-[11px] font-bold cursor-pointer"
                        >
                          <Download size={12} /> PDF
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() => removeRow(row.id)}
                      className="p-1.5 text-slate-500 hover:text-red-400 disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
