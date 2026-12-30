import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { CVProvider, useCV } from './context/CVContext';
import { TEMPLATE_META } from './templates/Templates';
import StepperHeader from './components/StepperHeader';
import IntakeStep from './components/IntakeStep';
import ReviewStep from './components/ReviewStep';

function CVApp() {
  const { activeTemplateIndex, setActiveTemplateIndex, fitMode, setFitMode, pageStats } = useCV();
  const [activeStep, setActiveStep] = useState(1);

  const activeMeta = TEMPLATE_META[activeTemplateIndex] || TEMPLATE_META[0];
  const ActiveTemplate = activeMeta.component;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden font-sans flex flex-col bg-[#0B1120] print:block print:min-h-0 print:overflow-visible print:bg-white text-slate-100">
      {/* Ambient Canvas Background */}
      <div className="fixed inset-0 z-0 pointer-events-none print:hidden overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-indigo-600/20 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-blue-500/20 rounded-full blur-[120px] mix-blend-screen" />
      </div>

      {/* Top 3-Step Navigation Bar */}
      <StepperHeader activeStep={activeStep} onStepChange={setActiveStep} />

      {/* Active Step Content */}
      <div className="relative z-10 flex-1 flex flex-col print:block">
        {activeStep === 1 && (
          <IntakeStep
            onComplete={() => setActiveStep(2)}
            onSkipToReview={() => setActiveStep(2)}
            onGoToTemplates={() => setActiveStep(3)}
          />
        )}

        {activeStep === 2 && (
          <ReviewStep
            onBack={() => setActiveStep(1)}
            onNext={() => setActiveStep(3)}
          />
        )}

        {activeStep === 3 && (
          <div className="flex flex-col items-center py-8 print:block print:py-0 pb-36 print:pb-0">
            {/* Active Template + Page Fit Controls Bar */}
            <div className="mb-5 print:hidden flex flex-wrap items-center justify-center gap-3 px-4">
              <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/10 shadow-lg">
                <span
                  className="w-2.5 h-2.5 rounded-full ring-2 ring-white/20"
                  style={{
                    background: `linear-gradient(135deg, ${activeMeta.swatchPrimary} 50%, ${activeMeta.swatchAccent} 50%)`,
                  }}
                />
                <span className="text-xs font-bold tracking-wide text-white">
                  {activeMeta.number} · {activeMeta.name}
                </span>
                <span className="text-[11px] text-slate-400 border-l border-white/10 pl-3">
                  {activeMeta.style}
                </span>
              </div>

              {/* Live Page Count Badge + Fit Mode Switch */}
              <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/10 shadow-lg">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    pageStats.pageCount === 1
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/30'
                  }`}
                >
                  {pageStats.pageCount} {pageStats.pageCount === 1 ? 'Page' : 'Pages'}
                </span>

                <div className="flex items-center bg-slate-950/80 rounded-full p-0.5 border border-white/5">
                  <button
                    type="button"
                    onClick={() => setFitMode('auto-1page')}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      fitMode === 'auto-1page'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Auto-Fit 1 Page
                  </button>
                  <button
                    type="button"
                    onClick={() => setFitMode('multi-page')}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      fitMode === 'multi-page'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Multi-Page
                  </button>
                </div>
              </div>
            </div>

            {/* True A4 CV Presentation Wrapper */}
            <div className="w-full flex justify-center px-4 print:block print:px-0 overflow-x-auto print:overflow-visible">
              <div className="relative group shrink-0 print:block">
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/25 to-purple-500/25 blur-2xl opacity-45 group-hover:opacity-75 transition-opacity duration-700 rounded-3xl print:hidden" />
                <div
                  id="cv-preview-paper"
                  className="relative ring-1 ring-white/15 shadow-[0_30px_100px_-15px_rgba(0,0,0,0.85)] print:ring-0 print:shadow-none"
                >
                  <ActiveTemplate />
                </div>
              </div>
            </div>

            {/* Floating Glassmorphic Template Switcher Dock */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 print:hidden max-w-[95vw]">
              <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.65)] rounded-full px-4 sm:px-5 py-3 flex items-center gap-3 sm:gap-5">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  title="Edit CV Data"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <SlidersHorizontal size={13} />
                  <span className="hidden md:inline">Edit Data</span>
                </button>

                <div className="w-px h-7 bg-white/10" />

                <div className="flex gap-1.5 items-center">
                  {TEMPLATE_META.map((tpl, i) => {
                    const isActive = activeTemplateIndex === i;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setActiveTemplateIndex(i)}
                        title={`${tpl.number} · ${tpl.name} (${tpl.style})`}
                        className={`group/btn relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.55)] scale-110'
                            : 'bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white hover:scale-105 border border-white/10'
                        }`}
                      >
                        <span>{i + 1}</span>
                        <span
                          className="absolute -bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full border border-slate-900"
                          style={{
                            background: `linear-gradient(135deg, ${tpl.swatchPrimary} 50%, ${tpl.swatchAccent} 50%)`,
                          }}
                        />
                        <span className="pointer-events-none opacity-0 group-hover/btn:opacity-100 transition-opacity absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-950/95 text-white text-[11px] font-medium px-2.5 py-1 rounded-lg border border-white/10 shadow-xl">
                          {tpl.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="w-px h-7 bg-white/10" />

                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex shrink-0 items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 rounded-full text-xs sm:text-sm font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.55)] transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                    />
                  </svg>
                  Export PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <CVProvider>
      <CVApp />
    </CVProvider>
  );
}
