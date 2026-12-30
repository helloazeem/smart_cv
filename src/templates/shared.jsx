import React, { useLayoutEffect, useRef, useState } from 'react';
import { Phone, Mail, MapPin, Globe, Link2, Hash, X, Plus } from 'lucide-react';
import { useCV, EditableText, PhotoUpload } from '../context/CVContext';

const FOOTER_SAFE_MM = 14;
const HEADER_SAFE_MM = 18;
const A4_HEIGHT_MM = 297;
const A4_WIDTH_MM = 210;
const MAX_AUTOFIT_RATIO = 1.32;

export const A4Page = ({
  children,
  className = '',
  pageBgStyle = {},
  accentColor = '#334155',
  headerInsetClass = 'left-0 right-0 px-10',
}) => {
  const { data, fitMode, setPageStats } = useCV();
  const rootRef = useRef(null);
  const contentRef = useRef(null);
  const rulerRef = useRef(null);
  const isComputingRef = useRef(false);

  const [layout, setLayout] = useState({
    pageCount: 1,
    scale: 1,
    autoSwitchedToMulti: false,
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    const ruler = rulerRef.current;
    if (!root || !content || !ruler) return;

    let rafId = null;

    const computeLayout = () => {
      isComputingRef.current = true;
      try {
        const pageHeightPx = ruler.getBoundingClientRect().height || 1122.5;
        const pxPerMm = pageHeightPx / A4_HEIGHT_MM;
        const footerSafePx = FOOTER_SAFE_MM * pxPerMm;
        const headerSafePx = HEADER_SAFE_MM * pxPerMm;
        const usablePagePx = pageHeightPx - headerSafePx - footerSafePx;

        // 1. Reset any prior pagination pushes & scaling to measure true natural height
        const pushed = content.querySelectorAll('[data-page-push]');
        pushed.forEach((el) => {
          el.style.marginTop = '';
          delete el.dataset.pagePush;
        });
        content.style.transform = '';
        content.style.width = '';

        const naturalHeight = Math.ceil(content.getBoundingClientRect().height);

        // 2. Auto-Fit 1 Page mode
        if (fitMode === 'auto-1page') {
          if (naturalHeight <= pageHeightPx + 2) {
            const next = { pageCount: 1, scale: 1, autoSwitchedToMulti: false };
            setLayout((prev) =>
              prev.pageCount === next.pageCount &&
              prev.scale === next.scale &&
              prev.autoSwitchedToMulti === next.autoSwitchedToMulti
                ? prev
                : next
            );
            setPageStats({ pageCount: 1, appliedScale: 1, autoSwitchedToMulti: false });
            return;
          }

          if (naturalHeight <= pageHeightPx * MAX_AUTOFIT_RATIO) {
            const s = Math.max(0.76, (pageHeightPx - 2) / naturalHeight);
            const roundedS = Number(s.toFixed(4));
            content.style.width = `${(A4_WIDTH_MM / roundedS).toFixed(3)}mm`;
            content.style.transform = `scale(${roundedS})`;
            content.style.transformOrigin = 'top left';

            const next = { pageCount: 1, scale: roundedS, autoSwitchedToMulti: false };
            setLayout((prev) =>
              prev.pageCount === next.pageCount &&
              prev.scale === next.scale &&
              prev.autoSwitchedToMulti === next.autoSwitchedToMulti
                ? prev
                : next
            );
            setPageStats({ pageCount: 1, appliedScale: roundedS, autoSwitchedToMulti: false });
            return;
          }
        }

        // 3. Multi-Page Pagination (explicit Multi-Page mode or long CV > 1.32x A4)
        const rootTop = root.getBoundingClientRect().top;
        const columns = Array.from(content.querySelectorAll('[data-cv-column]'));
        const flowContainers = columns.length > 0 ? columns : [content];

        let maxBottom = 0;

        for (const col of flowContainers) {
          const blocks = Array.from(col.querySelectorAll('[data-cv-block]'));
          for (const block of blocks) {
            const rect = block.getBoundingClientRect();
            const blockHeight = rect.height;
            if (blockHeight <= 0 || blockHeight > usablePagePx) continue;

            const relTop = rect.top - rootTop;
            const relBottom = rect.bottom - rootTop;
            const pageIdx = Math.max(0, Math.floor(relTop / pageHeightPx));
            const safeBottom = (pageIdx + 1) * pageHeightPx - footerSafePx;

            if (relBottom > safeBottom) {
              const nextPageStart = (pageIdx + 1) * pageHeightPx + headerSafePx;
              const currentMt = parseFloat(window.getComputedStyle(block).marginTop) || 0;
              const delta = nextPageStart - relTop;
              if (delta > 0) {
                block.style.marginTop = `${currentMt + delta}px`;
                block.dataset.pagePush = '1';
              }
            }
          }

          const colRect = col.getBoundingClientRect();
          const colBottom = colRect.bottom - rootTop;
          if (colBottom > maxBottom) maxBottom = colBottom;
        }

        const finalContentBottom = Math.max(maxBottom, content.getBoundingClientRect().height);
        const totalPages = Math.max(
          1,
          Math.min(10, Math.ceil((finalContentBottom - 2) / pageHeightPx))
        );
        const autoSwitched = fitMode === 'auto-1page' && totalPages > 1;

        const next = {
          pageCount: totalPages,
          scale: 1,
          autoSwitchedToMulti: autoSwitched,
        };
        setLayout((prev) =>
          prev.pageCount === next.pageCount &&
          prev.scale === next.scale &&
          prev.autoSwitchedToMulti === next.autoSwitchedToMulti
            ? prev
            : next
        );
        setPageStats({
          pageCount: totalPages,
          appliedScale: 1,
          autoSwitchedToMulti: autoSwitched,
        });
      } finally {
        setTimeout(() => {
          isComputingRef.current = false;
        }, 0);
      }
    };

    const scheduleCompute = () => {
      if (isComputingRef.current) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeLayout);
    };

    scheduleCompute();

    // Re-run once fonts finish loading
    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleCompute);
    }

    const observer = new ResizeObserver(scheduleCompute);
    observer.observe(content);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [data, fitMode, setPageStats]);

  const exactHeightStyle =
    layout.pageCount === 1
      ? `${A4_HEIGHT_MM}mm`
      : `calc(${layout.pageCount * A4_HEIGHT_MM}mm - 0.5mm)`;

  return (
    <div
      ref={rootRef}
      style={{ ...pageBgStyle, height: exactHeightStyle }}
      className={`w-[210mm] box-border mx-auto relative overflow-hidden print:shadow-none ${className}`}
    >
      {/* Hidden exact 297mm ruler for DPI-accurate page math */}
      <div
        ref={rulerRef}
        aria-hidden="true"
        style={{ height: `${A4_HEIGHT_MM}mm` }}
        className="absolute top-0 left-0 w-0 pointer-events-none invisible"
      />

      {/* Live React CV Content */}
      <div ref={contentRef} className="w-full">
        {children}
      </div>

      {/* Multi-Page Overlays: Continuation Headers, Page Footers & Screen Break Bars */}
      {layout.pageCount > 1 &&
        Array.from({ length: layout.pageCount }, (_, idx) => {
          const pageNum = idx + 1;
          return (
            <React.Fragment key={pageNum}>
              {/* Page 2+ Continuation Header */}
              {pageNum > 1 && (
                <div
                  style={{ top: `${idx * A4_HEIGHT_MM}mm`, height: `${HEADER_SAFE_MM}mm` }}
                  className={`absolute ${headerInsetClass} pointer-events-none flex flex-col justify-end pb-2.5 z-20`}
                >
                  <div className="flex items-center justify-between text-[9px] tracking-[0.18em] uppercase text-slate-400">
                    <span className="font-bold text-slate-600 truncate max-w-[65%]">
                      {data.personal?.name || 'CURRICULUM VITAE'}
                    </span>
                    <span className="font-medium">Curriculum Vitae</span>
                  </div>
                  <div
                    className="h-px w-full mt-1.5 opacity-35"
                    style={{ backgroundColor: accentColor }}
                  />
                </div>
              )}

              {/* Page X of Y Footer */}
              <div
                style={{ top: `calc(${pageNum * A4_HEIGHT_MM}mm - 10mm)` }}
                className={`absolute ${headerInsetClass} pointer-events-none flex justify-end z-20`}
              >
                <span className="text-[9px] font-medium tracking-wider text-slate-400">
                  Page {pageNum} of {layout.pageCount}
                </span>
              </div>

              {/* Screen-Only Visual Page Break Separator */}
              {pageNum < layout.pageCount && (
                <div
                  data-export-ignore="true"
                  style={{ top: `${pageNum * A4_HEIGHT_MM}mm` }}
                  className="absolute left-0 right-0 -translate-y-1/2 z-30 pointer-events-none print:hidden flex items-center"
                >
                  <div className="w-full border-t-2 border-dashed border-indigo-400/70" />
                  <span className="absolute left-1/2 -translate-x-1/2 bg-slate-900/95 text-indigo-200 border border-indigo-400/40 text-[10px] font-bold tracking-wide px-3 py-0.5 rounded-full shadow-lg whitespace-nowrap">
                    Page {pageNum} ends · Page {pageNum + 1} begins
                  </span>
                </div>
              )}
            </React.Fragment>
          );
        })}
    </div>
  );
};

/**
 * Standardized physical 35mm × 45mm passport portrait frame so full face & shoulders are always visible.
 */
export const PassportPhoto = ({ className = '' }) => (
  <PhotoUpload
    className={`w-[35mm] h-[45mm] rounded-[4px] border border-slate-300/90 bg-white shrink-0 ${className}`}
  />
);

export const ContactIcon = ({ icon, value = '', index = 0, size = 13, className = '' }) => {
  const key = (icon || '').toLowerCase();
  const val = (value || '').toLowerCase();

  if (key === 'phone' || key === 'tel') return <Phone size={size} className={className} />;
  if (key === 'email' || key === 'mail' || val.includes('@')) return <Mail size={size} className={className} />;
  if (key === 'location' || key === 'address' || key === 'map') return <MapPin size={size} className={className} />;
  if (key === 'linkedin' || val.includes('linkedin')) return <Link2 size={size} className={className} />;
  if (key === 'globe' || key === 'web' || val.includes('http') || val.includes('.com')) {
    return <Globe size={size} className={className} />;
  }

  if (index === 0) return <Phone size={size} className={className} />;
  if (index === 1) return <Mail size={size} className={className} />;
  if (index === 2) return <MapPin size={size} className={className} />;
  return <Hash size={size} className={className} />;
};

/**
 * Zero-flow-height hover-revealed Add button so Screen Preview height === Print PDF height 1:1.
 */
export const AddBtn = ({ onClick, text, className = '' }) => (
  <div data-export-ignore="true" className="relative h-0 overflow-visible print:hidden">
    <button
      type="button"
      onClick={onClick}
      className={`opacity-0 hover:opacity-100 focus:opacity-100 group-hover/sec:opacity-90 absolute right-0 -top-2 z-20 px-2 py-0.5 rounded-full bg-slate-900/85 text-white text-[9.5px] font-semibold shadow-md transition-opacity flex items-center gap-0.5 cursor-pointer whitespace-nowrap ${className}`}
    >
      <Plus size={10} />
      <span>{text}</span>
    </button>
  </div>
);

export const RemoveBtn = ({ onClick, title = 'Remove', className = '' }) => (
  <button
    type="button"
    data-export-ignore="true"
    onClick={onClick}
    title={title}
    className={`opacity-0 group-hover/item:opacity-100 focus:opacity-100 p-0.5 rounded hover:bg-red-500/15 hover:text-red-500 transition-all print:hidden cursor-pointer shrink-0 ${className}`}
  >
    <X size={12} />
  </button>
);

export const EditableEduDetails = ({
  details,
  eduIndex,
  updateEducationDetail,
  variant = 'grid',
  labelClass = 'font-semibold text-slate-800',
  valueClass = 'text-slate-600',
  chipClass = 'bg-slate-100 text-slate-700',
}) => {
  if (!details || details.length === 0) return null;

  if (variant === 'chips') {
    return (
      <div className="flex flex-wrap gap-1.5 mt-1.5">
        {details.map((d, dIdx) => (
          <React.Fragment key={d.id}>
            {(d.col1_label || d.col1_value) && (
              <div className={`inline-flex items-baseline gap-1 px-2 py-0.5 rounded text-[10px] ${chipClass}`}>
                <EditableText
                  tagName="span"
                  className={labelClass}
                  value={d.col1_label}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col1_label', val)}
                />
                <EditableText
                  tagName="span"
                  className={valueClass}
                  value={d.col1_value}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col1_value', val)}
                />
              </div>
            )}
            {(d.col2_label || d.col2_value) && (
              <div className={`inline-flex items-baseline gap-1 px-2 py-0.5 rounded text-[10px] ${chipClass}`}>
                <EditableText
                  tagName="span"
                  className={labelClass}
                  value={d.col2_label}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col2_label', val)}
                />
                <EditableText
                  tagName="span"
                  className={valueClass}
                  value={d.col2_value}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col2_value', val)}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-1.5 text-[10.5px]">
      {details.map((d, dIdx) => {
        const hasCol2 = Boolean(d.col2_label || d.col2_value);
        return (
          <React.Fragment key={d.id}>
            <div className={`${hasCol2 ? 'col-span-1' : 'col-span-2'} flex items-baseline gap-1 leading-snug`}>
              <EditableText
                tagName="span"
                className={`${labelClass} shrink-0`}
                value={d.col1_label}
                onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col1_label', val)}
              />
              <EditableText
                tagName="span"
                className={valueClass}
                value={d.col1_value}
                onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col1_value', val)}
              />
            </div>
            {hasCol2 && (
              <div className="col-span-1 flex items-baseline gap-1 leading-snug">
                <EditableText
                  tagName="span"
                  className={`${labelClass} shrink-0`}
                  value={d.col2_label}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col2_label', val)}
                />
                <EditableText
                  tagName="span"
                  className={valueClass}
                  value={d.col2_value}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col2_value', val)}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const EditableSkillPills = ({
  skills = [],
  onUpdate,
  onRemove,
  onAdd,
  pillClass = 'bg-slate-100 text-slate-700 border border-slate-200',
  addClass = '',
}) => {
  if (!skills || skills.length === 0) return null;
  return (
    <div className="group/sec relative">
      <div className="flex flex-wrap gap-1">
        {skills.map((skill, idx) => (
          <span
            key={idx}
            className={`group/item inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium leading-tight ${pillClass}`}
          >
            <EditableText
              tagName="span"
              value={skill}
              onChange={(val) => onUpdate(idx, val)}
            />
            <RemoveBtn onClick={() => onRemove(idx)} className="text-current opacity-60" />
          </span>
        ))}
      </div>
      {onAdd && <AddBtn text="Skill" className={addClass} onClick={onAdd} />}
    </div>
  );
};

export const EditableLanguagesList = ({
  languages = [],
  onUpdate,
  onRemove,
  onAdd,
  nameClass = 'font-semibold text-slate-800',
  levelClass = 'text-slate-500',
  addClass = '',
}) => {
  if (!languages || languages.length === 0) return null;
  return (
    <div className="group/sec relative">
      <div className="space-y-1 text-[10.5px]">
        {languages.map((lang, idx) => (
          <div key={lang.id} className="group/item flex items-center justify-between gap-2">
            <EditableText
              tagName="span"
              className={nameClass}
              value={lang.name}
              onChange={(val) => onUpdate(idx, 'name', val)}
            />
            <div className="flex items-center gap-1 shrink-0">
              <EditableText
                tagName="span"
                className={levelClass}
                value={lang.level}
                onChange={(val) => onUpdate(idx, 'level', val)}
              />
              <RemoveBtn onClick={() => onRemove(idx)} className="text-current opacity-50" />
            </div>
          </div>
        ))}
      </div>
      {onAdd && <AddBtn text="Language" className={addClass} onClick={onAdd} />}
    </div>
  );
};
