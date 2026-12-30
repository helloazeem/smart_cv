import { useState, useEffect, useRef } from 'react';
import {
  Camera,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Sparkles,
  ScanFace,
  Wand2,
  Check,
  Loader2,
  Upload,
} from 'lucide-react';
import { useCV } from '../context/CVContext';
import {
  PHOTO_PRESETS,
  loadImageElement,
  createSmallPreviewDataUrl,
  computeSmartCropParams,
  renderProcessedPhoto,
  cropRegionFromImage,
} from '../utils/photoProcessor';
import { detectPortraitBox, fileToDataUrl } from '../services/aiExtractor';

export default function PhotoStudio({
  passportPreviewUrl = null,
  passportPhotoBox = null,
  compact = false,
  onPhotoUploaded = null,
}) {
  const { data, updatePersonal } = useCV();
  const fileInputRef = useRef(null);

  const [sourceUrl, setSourceUrl] = useState(null);
  const [presetId, setPresetId] = useState('passport');
  const [zoom, setZoom] = useState(1.05);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0.05);
  const [rotation, setRotation] = useState(0);
  const [autoEnhance, setAutoEnhance] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [processedPreview, setProcessedPreview] = useState(data.personal.photoUrl);

  // Drag-to-pan state
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const activePreset = PHOTO_PRESETS[presetId];

  // Re-render resized output whenever parameters change
  useEffect(() => {
    if (!sourceUrl) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const outUrl = await renderProcessedPhoto(sourceUrl, {
          presetId,
          zoom,
          offsetX,
          offsetY,
          rotation,
          autoEnhance,
        });
        if (!cancelled) {
          setProcessedPreview(outUrl);
          updatePersonal('photoUrl', outUrl);
        }
      } catch {
        // Ignore transient render errors
      }
    }, 60);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceUrl, presetId, zoom, offsetX, offsetY, rotation, autoEnhance]);

  const runSmartAutoFrame = async (imgDataUrl, targetPreset = presetId) => {
    setProcessing(true);
    setStatusMsg('Detecting face & framing...');
    try {
      const img = await loadImageElement(imgDataUrl);
      const small = await createSmallPreviewDataUrl(imgDataUrl, 512);
      const box = await detectPortraitBox(small);
      const params = computeSmartCropParams(
        img.naturalWidth,
        img.naturalHeight,
        box,
        targetPreset
      );
      setZoom(params.zoom);
      setOffsetX(params.offsetX);
      setOffsetY(params.offsetY);
      setRotation(0);
      setStatusMsg(box ? 'Auto-centered on face' : 'Auto-framed');
    } catch {
      setZoom(1.05);
      setOffsetX(0);
      setOffsetY(0.05);
      setStatusMsg('Ready');
    } finally {
      setProcessing(false);
    }
  };

  const handleFileSelected = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = await fileToDataUrl(file);
    setSourceUrl(url);
    onPhotoUploaded?.();
    await runSmartAutoFrame(url, presetId);
  };

  const handleExtractFromPassport = async () => {
    if (!passportPreviewUrl) return;
    setProcessing(true);
    setStatusMsg('Locating portrait on passport...');
    try {
      let box = passportPhotoBox;
      if (!box) {
        const small = await createSmallPreviewDataUrl(passportPreviewUrl, 640);
        box = await detectPortraitBox(small);
      }
      if (!box) {
        setStatusMsg('Could not detect portrait — please upload photo directly.');
        setProcessing(false);
        return;
      }
      const croppedUrl = await cropRegionFromImage(passportPreviewUrl, box);
      setSourceUrl(croppedUrl);
      setZoom(1.0);
      setOffsetX(0);
      setOffsetY(0);
      setRotation(0);
      setStatusMsg('Extracted & resized from passport');
    } catch {
      setStatusMsg('Extraction failed — upload a photo directly.');
    } finally {
      setProcessing(false);
    }
  };

  const handlePointerDown = (e) => {
    if (!sourceUrl) return;
    e.preventDefault();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offsetX,
      origY: offsetY,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = (e.clientX - dragRef.current.startX) / 220;
    const dy = (e.clientY - dragRef.current.startY) / 220;
    setOffsetX(Math.max(-0.6, Math.min(0.6, dragRef.current.origX + dx)));
    setOffsetY(Math.max(-0.6, Math.min(0.6, dragRef.current.origY + dy)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      className={`rounded-2xl bg-slate-900/70 border border-white/10 ${
        compact ? 'p-4' : 'p-5'
      } flex flex-col gap-4`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Camera size={14} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white leading-tight">
              Candidate Photo &amp; Auto-Resize
            </h3>
            <p className="text-[11px] text-slate-400">
              Auto-crops &amp; normalizes to print-ready actual size
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          <Upload size={12} />
          {sourceUrl ? 'Replace' : 'Upload Photo'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileSelected(e.target.files?.[0])}
        />
      </div>

      {/* Main Preview + Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
        {/* Interactive Portrait Frame */}
        <div className="flex flex-col items-center gap-2 shrink-0">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onClick={() => {
              if (!sourceUrl) fileInputRef.current?.click();
            }}
            style={{
              aspectRatio: `${activePreset.width} / ${activePreset.height}`,
            }}
            className={`relative w-32 rounded-xl overflow-hidden border-2 ${
              sourceUrl
                ? 'border-emerald-400/60 cursor-grab active:cursor-grabbing'
                : 'border-dashed border-slate-600 hover:border-indigo-400 cursor-pointer'
            } bg-slate-950 shadow-lg select-none`}
          >
            {processedPreview ? (
              <img
                src={processedPreview}
                alt="Resized Portrait"
                draggable={false}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-3 text-center">
                <Camera size={22} className="mb-1.5" />
                <span className="text-[10px] font-medium">Upload Photo</span>
              </div>
            )}

            {processing && (
              <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center gap-1.5 text-center p-2">
                <Loader2 size={18} className="animate-spin text-emerald-400" />
                <span className="text-[10px] text-slate-200 font-medium">{statusMsg}</span>
              </div>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
            <Check size={10} />
            {activePreset.dpiLabel}
          </span>
        </div>

        {/* Fine-Tuning Controls */}
        <div className="flex-1 w-full space-y-3">
          {/* Size Presets */}
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Actual Size Preset
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {Object.values(PHOTO_PRESETS).map((preset) => {
                const active = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPresetId(preset.id)}
                    className={`px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-500/20 border-indigo-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <div className="text-[11px] font-bold leading-tight">{preset.label}</div>
                    <div className="text-[9.5px] opacity-75">{preset.sublabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <ZoomOut size={11} /> Zoom
              </span>
              <span className="font-mono text-[10.5px] text-slate-300">
                {Math.round(zoom * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="1"
                max="2.8"
                step="0.05"
                value={zoom}
                disabled={!sourceUrl}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer disabled:opacity-40"
              />
              <ZoomIn size={12} className="text-slate-400 shrink-0" />
            </div>
          </div>

          {/* Quick Adjustment Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              disabled={!sourceUrl || processing}
              onClick={() => runSmartAutoFrame(sourceUrl, presetId)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <ScanFace size={12} className="text-indigo-400" />
              Auto-Center
            </button>
            <button
              type="button"
              disabled={!sourceUrl}
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <RotateCw size={12} className="text-blue-400" />
              Rotate
            </button>
            <button
              type="button"
              disabled={!sourceUrl}
              onClick={() => setAutoEnhance((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors disabled:opacity-40 cursor-pointer ${
                autoEnhance
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
              }`}
            >
              <Wand2 size={12} />
              Enhance
            </button>
          </div>

          {/* One-Click Fallback: Extract from Passport */}
          {passportPreviewUrl && (
            <button
              type="button"
              disabled={processing}
              onClick={handleExtractFromPassport}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600/25 to-purple-600/25 hover:from-indigo-600/40 hover:to-purple-600/40 border border-indigo-400/30 text-xs font-semibold text-indigo-200 transition-all cursor-pointer"
            >
              <Sparkles size={13} className="text-indigo-300" />
              Extract &amp; Resize Photo from Passport
            </button>
          )}

          {statusMsg && !processing && (
            <p className="text-[10.5px] text-slate-400">
              {statusMsg} {sourceUrl ? '· Drag image to fine-tune position.' : ''}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
