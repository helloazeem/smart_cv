import { useState } from 'react';
import { Check, Eye } from 'lucide-react';
import { StaticCVProvider } from '../context/CVContext';
import { TEMPLATE_META } from '../templates/Templates';
import { initialCVData } from '../data/initialData';

export default function TemplateSidePicker({
  selectedIndex = 0,
  onSelect,
  previewData = null,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const shownIndex = hoveredIndex !== null ? hoveredIndex : selectedIndex;
  const shownMeta = TEMPLATE_META[shownIndex] || TEMPLATE_META[0];
  const PreviewComponent = shownMeta.component;

  const subtleTemplates = TEMPLATE_META.filter((t) => t.group === 'subtle-ink');
  const monoTemplates = TEMPLATE_META.filter((t) => t.group === 'pure-bw');

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
      {/* LEFT: Grouped 15-Template List */}
      <div className="md:col-span-6 space-y-3 max-h-[380px] overflow-y-auto pr-1">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-300 mb-1.5">
            Subtle Ink — Print Clean (01–10)
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {subtleTemplates.map((tpl) => {
              const idx = TEMPLATE_META.findIndex((x) => x.id === tpl.id);
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => onSelect(idx)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600/25 border-indigo-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-mono font-bold opacity-70">{tpl.number}</span>
                    {isSelected ? (
                      <Check size={11} className="text-indigo-300" />
                    ) : (
                      <span
                        className="w-2 h-2 rounded-full border border-white/30"
                        style={{ backgroundColor: tpl.swatchPrimary }}
                      />
                    )}
                  </div>
                  <div className="text-[11px] font-bold leading-tight truncate">{tpl.name}</div>
                  <div className="text-[9.5px] text-slate-400 truncate">{tpl.style}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 mb-1.5">
            Pure Black &amp; White Monochrome (11–15)
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {monoTemplates.map((tpl) => {
              const idx = TEMPLATE_META.findIndex((x) => x.id === tpl.id);
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => onSelect(idx)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600/25 border-emerald-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-mono font-bold opacity-70">{tpl.number}</span>
                    <span className="text-[8.5px] font-bold px-1 rounded bg-white text-black">
                      B&amp;W
                    </span>
                  </div>
                  <div className="text-[11px] font-bold leading-tight truncate">{tpl.name}</div>
                  <div className="text-[9.5px] text-slate-400 truncate">{tpl.style}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT: Live Scaled A4 Side Preview */}
      <div className="md:col-span-6 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-2 px-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white">
            <Eye size={12} className="text-indigo-400" />
            {shownMeta.number} · {shownMeta.name}
          </span>
          <span className="text-[10px] text-slate-400">
            {shownMeta.group === 'pure-bw' ? 'Pure B&W' : shownMeta.style}
          </span>
        </div>

        {/* Exact A4 aspect ratio scaled container (250px wide -> scale = 250 / 794 = 0.315) */}
        <div className="w-[250px] h-[353px] rounded-lg overflow-hidden border border-white/15 bg-white shadow-2xl relative shrink-0">
          <div
            style={{
              width: '210mm',
              transform: 'scale(0.315)',
              transformOrigin: 'top left',
              pointerEvents: 'none',
            }}
          >
            <StaticCVProvider data={previewData || initialCVData} fitMode="auto-1page">
              <PreviewComponent />
            </StaticCVProvider>
          </div>
        </div>
      </div>
    </div>
  );
}
