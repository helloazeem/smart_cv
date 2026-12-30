import { useState } from 'react';
import { SlidersHorizontal, ChevronLeft, ChevronRight, LayoutGrid, X } from 'lucide-react';
import { CVProvider, useCV } from './context/CVContext';
import { TEMPLATE_META } from './templates/Templates';
import StepperHeader from './components/StepperHeader';
import IntakeStep from './components/IntakeStep';
import ReviewStep from './components/ReviewStep';

function CVApp() {
  const { activeTemplateIndex, setActiveTemplateIndex, fitMode, setFitMode, pageStats } = useCV();
  const [activeStep, setActiveStep] = useState(1);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const safeIndex =
    activeTemplateIndex >= 0 && activeTemplateIndex < TEMPLATE_META.length
      ? activeTemplateIndex
      : 0;
  const activeMeta = TEMPLATE_META[safeIndex];
  const ActiveTemplate = activeMeta.component;

  const subtleTemplates = TEMPLATE_META.filter((t) => t.group === 'subtle-ink');
  const monoTemplates = TEMPLATE_META.filter((t) => t.group === 'pure-bw');

  const handlePrev = () => {
    setActiveTemplateIndex((safeIndex - 1 + TEMPLATE_META.length) % TEMPLATE_META.length);
  };

  const handleNext = () => {
    setActiveTemplateIndex((safeIndex + 1) % TEMPLATE_META.length);
  };

  const handlePrint = () => {
    setGalleryOpen(false);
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
                  {activeMeta.group === 'pure-bw' ? 'Pure B&W Print' : activeMeta.style}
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
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-2xl opacity-40 group-hover:opacity-65 transition-opacity duration-700 rounded-3xl print:hidden" />
                <div
                  id="cv-preview-paper"
                  className="relative ring-1 ring-white/15 shadow-[0_30px_100px_-15px_rgba(0,0,0,0.85)] print:ring-0 print:shadow-none"
                >
                  <ActiveTemplate />
                </div>
              </div>
            </div>

            {/* All 15 Templates Grouped Popover */}
            {galleryOpen && (
              <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-3xl bg-slate-900/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.75)] p-5 print:hidden">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      All 15 Print-Clean Templates (35×45mm Photo)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      98% pure white paper — zero heavy toner fills, razor-sharp in B&amp;W or color print
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGalleryOpen(false)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
                  {/* Subtle Ink Group */}
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-300 mb-2">
                      Subtle Ink — Print Clean (01–10)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {subtleTemplates.map((tpl) => {
                        const idx = TEMPLATE_META.findIndex((x) => x.id === tpl.id);
                        const isActive = idx === safeIndex;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => {
                              setActiveTemplateIndex(idx);
                              setGalleryOpen(false);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              isActive
                                ? 'bg-indigo-600/25 border-indigo-400 text-white'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-mono font-bold opacity-70">
                                {tpl.number}
                              </span>
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-white/30"
                                style={{ backgroundColor: tpl.swatchPrimary }}
                              />
                            </div>
                            <div className="text-xs font-bold leading-tight truncate">{tpl.name}</div>
                            <div className="text-[10px] text-slate-400 truncate mt-0.5">{tpl.style}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pure B&W Group */}
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 mb-2">
                      Pure Black &amp; White Monochrome (11–15)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {monoTemplates.map((tpl) => {
                        const idx = TEMPLATE_META.findIndex((x) => x.id === tpl.id);
                        const isActive = idx === safeIndex;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => {
                              setActiveTemplateIndex(idx);
                              setGalleryOpen(false);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              isActive
                                ? 'bg-emerald-600/25 border-emerald-400 text-white'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-mono font-bold opacity-70">
                                {tpl.number}
                              </span>
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white text-black">
                                B&amp;W
                              </span>
                            </div>
                            <div className="text-xs font-bold leading-tight truncate">{tpl.name}</div>
                            <div className="text-[10px] text-slate-400 truncate mt-0.5">{tpl.style}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Floating Glassmorphic Template Switcher Dock */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 print:hidden max-w-[96vw]">
              <div className="bg-slate-900/85 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.65)] rounded-full px-4 py-2.5 flex items-center gap-3">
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

                {/* Prev / All Templates / Next */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    title="Previous Template"
                    className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                  >
                    <ChevronLeft size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setGalleryOpen((v) => !v)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                      galleryOpen
                        ? 'bg-indigo-600 border-indigo-400 text-white'
                        : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                    }`}
                  >
                    <LayoutGrid size={13} />
                    <span>
                      {activeMeta.number}/{TEMPLATE_META.length} · {activeMeta.name}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    title="Next Template"
                    className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>

                {/* Quick Numbered Pills (visible on larger screens) */}
                <div className="hidden xl:flex gap-1 items-center border-l border-white/10 pl-3">
                  {TEMPLATE_META.map((tpl, i) => {
                    const isActive = safeIndex === i;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setActiveTemplateIndex(i)}
                        title={`${tpl.number} · ${tpl.name}`}
                        className={`w-7 h-7 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow scale-110'
                            : 'bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="w-px h-7 bg-white/10" />

                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex shrink-0 items-center gap-2 px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 rounded-full text-xs sm:text-sm font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.55)] transition-all hover:-translate-y-0.5 cursor-pointer"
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
