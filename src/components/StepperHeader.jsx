import {
  UploadCloud,
  SlidersHorizontal,
  LayoutTemplate,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Layers,
  FolderHeart,
  FileText,
} from 'lucide-react';
import { useCV } from '../context/CVContext';

const STEPS = [
  { num: 1, label: 'Upload & AI', icon: UploadCloud },
  { num: 2, label: 'Review & Edit', icon: SlidersHorizontal },
  { num: 3, label: 'Templates & Print', icon: LayoutTemplate },
];

export default function StepperHeader({
  appMode,
  onModeChange,
  activeStep,
  onStepChange,
}) {
  const { resetToSample, lastSavedAt, savedCVs } = useCV();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1120]/90 backdrop-blur-xl border-b border-white/10 print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            onModeChange('single');
            onStepChange(1);
          }}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center shadow-[0_0_16px_rgba(79,70,229,0.5)]">
            <Sparkles size={16} className="text-white" />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-sm font-extrabold tracking-tight text-white leading-none">
              Smart CV
            </div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
              AI Passport &amp; Bulk Studio
            </div>
          </div>
        </button>

        {/* Top-Level Mode Switcher: Single CV | Bulk Generate | Saved CVs */}
        <nav className="flex items-center gap-1 bg-slate-900/90 border border-white/10 rounded-full p-1">
          <button
            type="button"
            onClick={() => onModeChange('single')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              appMode === 'single'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText size={13} />
            <span>Single CV</span>
          </button>

          <button
            type="button"
            onClick={() => onModeChange('bulk')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              appMode === 'bulk'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers size={13} />
            <span>Bulk Generate</span>
          </button>

          <button
            type="button"
            onClick={() => onModeChange('saved')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              appMode === 'saved'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FolderHeart size={13} />
            <span>Saved CVs</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                appMode === 'saved'
                  ? 'bg-white/20 text-white'
                  : 'bg-white/10 text-slate-300'
              }`}
            >
              {savedCVs.length}
            </span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {lastSavedAt && (
            <span className="hidden lg:inline-flex items-center gap-1 text-[11px] text-emerald-400/90 font-medium">
              <CheckCircle2 size={12} />
              Auto-saved
            </span>
          )}
          <button
            type="button"
            onClick={resetToSample}
            title="Reset to sample CV data"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Sample</span>
          </button>
        </div>
      </div>

      {/* Sub-Stepper Bar for Single CV Mode */}
      {appMode === 'single' && (
        <div className="border-t border-white/5 bg-slate-950/60">
          <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-center gap-2">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activeStep === step.num;
              const isCompleted = activeStep > step.num;
              return (
                <div key={step.num} className="flex items-center">
                  <button
                    type="button"
                    onClick={() => onStepChange(step.num)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : isCompleted
                        ? 'text-emerald-300 hover:bg-white/5'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold ${
                        isActive
                          ? 'bg-indigo-500 text-white'
                          : isCompleted
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {step.num}
                    </span>
                    <Icon size={12} className="hidden sm:block" />
                    <span>{step.label}</span>
                  </button>
                  {idx < STEPS.length - 1 && (
                    <div className="w-4 h-px bg-white/10 mx-1" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
