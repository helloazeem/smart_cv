import { UploadCloud, SlidersHorizontal, LayoutTemplate, Sparkles, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useCV } from '../context/CVContext';

const STEPS = [
  { num: 1, label: 'Upload & AI', icon: UploadCloud },
  { num: 2, label: 'Review & Edit', icon: SlidersHorizontal },
  { num: 3, label: 'Templates & Print', icon: LayoutTemplate },
];

export default function StepperHeader({ activeStep, onStepChange }) {
  const { resetToSample, lastSavedAt } = useCV();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1120]/85 backdrop-blur-xl border-b border-white/10 print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onStepChange(1)}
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
              AI Passport &amp; Resume Studio
            </div>
          </div>
        </button>

        {/* 3-Step Navigation */}
        <nav className="flex items-center gap-1 sm:gap-2 bg-slate-900/80 border border-white/10 rounded-full p-1">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = activeStep === step.num;
            const isCompleted = activeStep > step.num;
            return (
              <div key={step.num} className="flex items-center">
                <button
                  type="button"
                  onClick={() => onStepChange(step.num)}
                  className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-[0_0_18px_rgba(59,130,246,0.45)]'
                      : isCompleted
                      ? 'text-emerald-300 hover:bg-white/5'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : isCompleted
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {step.num}
                  </span>
                  <Icon size={13} className="hidden md:block" />
                  <span className="whitespace-nowrap">{step.label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div className="w-3 h-px bg-white/10 hidden sm:block mx-0.5" />
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {lastSavedAt && (
            <span className="hidden lg:inline-flex items-center gap-1 text-[11px] text-emerald-400/90 font-medium">
              <CheckCircle2 size={12} />
              Draft saved
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              resetToSample();
            }}
            title="Reset to sample CV data"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Sample</span>
          </button>
        </div>
      </div>
    </header>
  );
}
