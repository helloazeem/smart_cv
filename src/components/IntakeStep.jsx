import { useState, useRef } from 'react';
import {
  FileText,
  Sparkles,
  Upload,
  X,
  FolderPlus,
  Briefcase,
  Phone,
  Mail,
  ArrowRight,
  Loader2,
  ShieldCheck,
  AlertCircle,
  LayoutTemplate,
  Globe,
} from 'lucide-react';
import { useCV } from '../context/CVContext';
import { JOB_CATEGORIES, TARGET_REGIONS } from '../data/jobCategories';
import PhotoStudio from './PhotoStudio';
import { extractCVFromInputs, fileToDataUrl } from '../services/aiExtractor';
import { cropRegionFromImage, renderProcessedPhoto } from '../utils/photoProcessor';

export default function IntakeStep({ onComplete, onGoToTemplates, onSkipToReview }) {
  const { applyExtractionResult, resetToSample } = useCV();

  const passportInputRef = useRef(null);
  const docsInputRef = useRef(null);

  const [passportFile, setPassportFile] = useState(null);
  const [passportPreviewUrl, setPassportPreviewUrl] = useState(null);
  const [passportPhotoBox, setPassportPhotoBox] = useState(null);
  const [hasCustomPhoto, setHasCustomPhoto] = useState(false);
  const [supportingFiles, setSupportingFiles] = useState([]);

  const [categoryId, setCategoryId] = useState('warehouse');
  const [customCategory, setCustomCategory] = useState('');
  const [targetRegionId, setTargetRegionId] = useState('europe');

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [stageText, setStageText] = useState('');
  const [error, setError] = useState('');

  const handlePassportSelect = async (file) => {
    if (!file) return;
    setPassportFile(file);
    setPassportPhotoBox(null);
    if (file.type.startsWith('image/')) {
      const url = await fileToDataUrl(file);
      setPassportPreviewUrl(url);
    } else {
      setPassportPreviewUrl(null);
    }
  };

  const handleSupportingSelect = (fileList) => {
    if (!fileList?.length) return;
    setSupportingFiles((prev) => [...prev, ...Array.from(fileList)]);
  };

  const removeSupportingFile = (idx) => {
    setSupportingFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleExtract = async () => {
    if (!passportFile && supportingFiles.length === 0 && !notes.trim() && !categoryId && !customCategory.trim()) {
      setError('Please upload a passport copy or select a job category first.');
      return;
    }

    setLoading(true);
    setError('');
    setStageText('Starting AI CV generation...');

    try {
      const result = await extractCVFromInputs({
        passportFile,
        supportingFiles,
        categoryId,
        customCategory,
        targetRegionId,
        quickInputs: { phone, email, notes },
        onStage: setStageText,
      });

      let extractedPhotoUrl = null;
      if (result.passportPhotoBox) {
        setPassportPhotoBox(result.passportPhotoBox);
        if (!hasCustomPhoto && passportPreviewUrl) {
          try {
            setStageText('Auto-resizing portrait from passport...');
            const cropped = await cropRegionFromImage(passportPreviewUrl, result.passportPhotoBox);
            extractedPhotoUrl = await renderProcessedPhoto(cropped, { presetId: 'passport' });
          } catch {
            // Non-fatal
          }
        }
      }

      applyExtractionResult(result, extractedPhotoUrl);
      onComplete();
    } catch (err) {
      setError(err.message || 'Failed to generate CV. Please check your API key and try again.');
    } finally {
      setLoading(false);
      setStageText('');
    }
  };

  const selectedCategoryObj = JOB_CATEGORIES.find((c) => c.id === categoryId);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/25 text-indigo-300 text-xs font-semibold mb-3">
          <Sparkles size={12} />
          AI Passport OCR + Bangladesh Experience Generator
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Upload Passport, Photo &amp; Pick a Job Category
        </h1>
        <p className="text-sm text-slate-400 mt-2">
          Upload a passport (and optional SSC/HSC certificate), pick a work category, and AI generates realistic Bangladesh company experience, dates, trade skills, CEFR languages, and Travel &amp; Legal details.
        </p>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (6 cols): Passport + Photo Studio */}
        <div className="lg:col-span-6 space-y-5">
          {/* 1. Passport Copy Dropzone */}
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <FileText size={14} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white leading-tight">
                    1. Passport Copy
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Extracts Name, DOB, District, Passport No., Personal No., Dates &amp; Address
                  </p>
                </div>
              </div>
              {passportFile && (
                <button
                  type="button"
                  onClick={() => {
                    setPassportFile(null);
                    setPassportPreviewUrl(null);
                    setPassportPhotoBox(null);
                  }}
                  className="text-xs text-slate-400 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <X size={13} /> Clear
                </button>
              )}
            </div>

            {!passportFile ? (
              <div
                onClick={() => passportInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handlePassportSelect(e.dataTransfer.files?.[0]);
                }}
                className="border-2 border-dashed border-slate-700 hover:border-indigo-400 hover:bg-indigo-500/5 rounded-xl p-6 text-center transition-all cursor-pointer group"
              >
                <div className="w-11 h-11 rounded-full bg-white/5 group-hover:bg-indigo-500/15 flex items-center justify-center mx-auto mb-2.5 text-slate-400 group-hover:text-indigo-300 transition-colors">
                  <Upload size={20} />
                </div>
                <p className="text-sm font-semibold text-slate-200">
                  Click or drag &amp; drop passport scan
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports JPG, PNG, WEBP, or PDF
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-950/80 border border-indigo-500/30">
                {passportPreviewUrl ? (
                  <img
                    src={passportPreviewUrl}
                    alt="Passport preview"
                    className="w-20 h-14 object-cover rounded-lg border border-white/10 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-14 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-300 shrink-0">
                    <FileText size={22} />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-white truncate">{passportFile.name}</div>
                  <div className="text-[11px] text-emerald-400 mt-0.5">
                    Ready for AI OCR extraction
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => passportInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white cursor-pointer"
                >
                  Replace
                </button>
              </div>
            )}

            <input
              ref={passportInputRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => handlePassportSelect(e.target.files?.[0])}
            />
          </div>

          {/* 2. Photo Upload & Auto-Resize Studio */}
          <PhotoStudio
            passportPreviewUrl={passportPreviewUrl}
            passportPhotoBox={passportPhotoBox}
            onPhotoUploaded={() => setHasCustomPhoto(true)}
          />
        </div>

        {/* RIGHT COLUMN (6 cols): Job Category Picker + Supporting Docs + Quick Contact */}
        <div className="lg:col-span-6 space-y-5">
          {/* 3. Job Category & Destination Picker */}
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Briefcase size={14} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white leading-tight">
                    2. Job Category &amp; Work Experience
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Pick a trade — AI builds realistic Bangladesh company history &amp; skills
                  </p>
                </div>
              </div>
            </div>

            {/* Category Chips */}
            <div className="flex flex-wrap gap-1.5">
              {JOB_CATEGORIES.map((cat) => {
                const active = categoryId === cat.id && !customCategory.trim();
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategoryId(cat.id);
                      setCustomCategory('');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-500/25 border-indigo-400 text-white shadow-[0_0_12px_rgba(99,102,241,0.3)]'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Custom Category + Target Region */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Or Custom Category
                </label>
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="e.g. Forklift Operator, Baker..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <Globe size={11} className="text-indigo-400" />
                  Target Destination
                </label>
                <select
                  value={targetRegionId}
                  onChange={(e) => setTargetRegionId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white"
                >
                  {TARGET_REGIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedCategoryObj && !customCategory.trim() && (
              <div className="text-[11px] text-indigo-200/80 bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-3 py-2">
                <span className="font-semibold text-indigo-300">Auto-generates:</span>{' '}
                {selectedCategoryObj.headline} + 2 progressive Bangladesh roles with age-accurate dates &amp; trade skills.
              </div>
            )}

            {/* Quick Phone / Email / Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Phone / WhatsApp (Optional)
                </label>
                <div className="relative">
                  <Phone
                    size={13}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Email (Optional)
                </label>
                <div className="relative">
                  <Mail
                    size={13}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Extra Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional: specific company name, years, or extra details to include..."
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500 leading-relaxed"
              />
            </div>
          </div>

          {/* 4. Optional Supporting Documents */}
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <FolderPlus size={14} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white leading-tight">
                    3. SSC / HSC / Trade Certificates{' '}
                    <span className="text-[11px] font-normal text-slate-400">(Optional)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Extracts exact School, Board, Year, GPA &amp; Group automatically
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => docsInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                + Add Files
              </button>
            </div>

            {supportingFiles.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {supportingFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-white/10 text-xs text-slate-200"
                  >
                    <FileText size={12} className="text-purple-400 shrink-0" />
                    <span className="max-w-[180px] truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeSupportingFile(idx)}
                      className="text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div
                onClick={() => docsInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleSupportingSelect(e.dataTransfer.files);
                }}
                className="border border-dashed border-slate-700 hover:border-purple-400/60 hover:bg-purple-500/5 rounded-xl py-3.5 px-4 text-center text-xs text-slate-400 cursor-pointer transition-colors"
              >
                Drop SSC/HSC certificate, vocational diploma, or experience letter here
              </div>
            )}

            <input
              ref={docsInputRef}
              type="file"
              multiple
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => handleSupportingSelect(e.target.files)}
            />
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mt-5 flex items-center gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="mt-7 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/80 border border-white/10">
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <ShieldCheck size={15} className="text-emerald-400 shrink-0" />
          <span>
            Generates realistic Bangladesh company history, start/finish dates, skills &amp; CEFR languages.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              resetToSample();
              onGoToTemplates();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <LayoutTemplate size={14} />
            Sample &amp; Preview
          </button>

          <button
            type="button"
            onClick={onSkipToReview}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            Edit Manually
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={handleExtract}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 text-white text-xs sm:text-sm font-bold shadow-[0_0_25px_rgba(79,70,229,0.45)] disabled:opacity-60 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                {stageText || 'Generating CV...'}
              </>
            ) : (
              <>
                <Sparkles size={15} />
                Generate CV with AI
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
