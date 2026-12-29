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
} from 'lucide-react';
import { useCV } from '../context/CVContext';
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
  const [supportingFiles, setSupportingFiles] = useState([]);

  const [jobTitle, setJobTitle] = useState('');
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
    if (!passportFile && supportingFiles.length === 0 && !notes.trim() && !jobTitle.trim()) {
      setError('Please upload a passport copy, supporting document, or enter candidate details first.');
      return;
    }

    setLoading(true);
    setError('');
    setStageText('Starting AI extraction...');

    try {
      const result = await extractCVFromInputs({
        passportFile,
        supportingFiles,
        quickInputs: { jobTitle, phone, email, notes },
        onStage: setStageText,
      });

      let extractedPhotoUrl = null;
      if (result.passportPhotoBox) {
        setPassportPhotoBox(result.passportPhotoBox);
        // If user hasn't uploaded a custom photo yet and passport is an image, auto-extract & resize it as a helpful default
        if (passportPreviewUrl) {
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
      setError(err.message || 'Failed to extract CV data. Please check your API key and try again.');
    } finally {
      setLoading(false);
      setStageText('');
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/25 text-indigo-300 text-xs font-semibold mb-3">
          <Sparkles size={12} />
          AI-Powered Passport &amp; Document Intake
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Upload Your Passport &amp; Photo to Build a Modern CV
        </h1>
        <p className="text-sm text-slate-400 mt-2">
          Gemini AI extracts your identity, merges optional certificates or notes, auto-resizes your photo to print-ready size, and prepares your resume.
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
                    Extracts Name, Parents&apos; Names, DOB, Place of Birth, Passport No. &amp; Address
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
          />
        </div>

        {/* RIGHT COLUMN (6 cols): Quick Inputs + Supporting Docs */}
        <div className="lg:col-span-6 space-y-5">
          {/* 3. Quick Candidate Details */}
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Briefcase size={14} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white leading-tight">
                  2. Role, Contact &amp; Career Notes
                </h2>
                <p className="text-[11px] text-slate-400">
                  AI merges these with your passport &amp; writes a tailored summary
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Target Job Title
                </label>
                <div className="relative">
                  <Briefcase
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Interior Designer, Electrical Technician, Accountant..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Experience, Education &amp; Extra Instructions (Optional)
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Paste work history, education, or rough notes (e.g. 'Worked at EDGE Furniture 2017–2026 as Interior Designer; Diploma in Interior Design 2020')..."
                  className="w-full p-3 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500 leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* 4. Optional Supporting Documents */}
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <FolderPlus size={14} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white leading-tight">
                    3. Supporting Documents{' '}
                    <span className="text-[11px] font-normal text-slate-400">(Optional)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Diplomas, certificates, experience letters, or an old CV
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
                className="border border-dashed border-slate-700 hover:border-purple-400/60 hover:bg-purple-500/5 rounded-xl py-4 px-4 text-center text-xs text-slate-400 cursor-pointer transition-colors"
              >
                Drop certificates, experience letters, or old CV here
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
            Essential passport fields are enabled by default; optional fields can be toggled in Step 2.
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
            Load Sample &amp; Preview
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
                {stageText || 'Extracting...'}
              </>
            ) : (
              <>
                <Sparkles size={15} />
                Extract &amp; Build CV with AI
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
