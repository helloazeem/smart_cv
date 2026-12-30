import { useState } from 'react';
import {
  Search,
  Download,
  FileArchive,
  SlidersHorizontal,
  Eye,
  Trash2,
  LayoutTemplate,
  CheckSquare,
  Square,
  X,
  FolderOpen,
} from 'lucide-react';
import { useCV } from '../context/CVContext';
import { TEMPLATE_META } from '../templates/Templates';
import TemplateSidePicker from './TemplateSidePicker';

export default function SavedCVsView({
  onEditSavedCV,
  onPreviewSavedCV,
  onDownloadSingle,
  onDownloadZip,
  onGoToSingle,
}) {
  const { savedCVs, deleteSavedCVById, deleteSavedCVsByIds, updateSavedCVTemplate } = useCV();

  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [templateModalCv, setTemplateModalCv] = useState(null);

  const filtered = savedCVs.filter((cv) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      (cv.candidateName || '').toLowerCase().includes(q) ||
      (cv.jobTitle || '').toLowerCase().includes(q) ||
      (cv.categoryLabel || '').toLowerCase().includes(q) ||
      (cv.passportNo || '').toLowerCase().includes(q)
    );
  });

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((c) => c.id));
    }
  };

  const selectedRecords = savedCVs.filter((c) => selectedIds.includes(c.id));

  const formatDate = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-7 pb-20 space-y-6">
      {/* Header & Bulk Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Saved CVs Library ({savedCVs.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            All generated Single &amp; Bulk CVs are saved locally in your browser. Edit details, switch templates, or download PDFs in 1 click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedRecords.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => onDownloadZip(selectedRecords)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-extrabold shadow-lg cursor-pointer"
              >
                <FileArchive size={14} />
                Download Selected ZIP ({selectedRecords.length})
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteSavedCVsByIds(selectedIds);
                  setSelectedIds([]);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-semibold cursor-pointer"
              >
                <Trash2 size={13} /> Delete ({selectedRecords.length})
              </button>
            </>
          )}
        </div>
      </div>

      {/* Search & Select All Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-900/70 border border-white/10">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by candidate name, passport number, or job category..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
          />
        </div>
        {filtered.length > 0 && (
          <button
            type="button"
            onClick={toggleSelectAll}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 cursor-pointer shrink-0"
          >
            {selectedIds.length === filtered.length ? (
              <CheckSquare size={14} className="text-indigo-400" />
            ) : (
              <Square size={14} className="text-slate-400" />
            )}
            {selectedIds.length === filtered.length ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>

      {/* Saved CV Cards Grid */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-slate-900/50 border border-dashed border-white/10 space-y-3">
          <FolderOpen size={32} className="mx-auto text-slate-500" />
          <div className="text-sm font-bold text-slate-300">
            {savedCVs.length === 0 ? 'No saved CVs yet' : 'No matching CVs found'}
          </div>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {savedCVs.length === 0
              ? 'Generate a Single CV or run Bulk Generate — every CV will automatically appear here for 1-click editing and PDF download.'
              : 'Try clearing your search filter.'}
          </p>
          {savedCVs.length === 0 && (
            <button
              type="button"
              onClick={onGoToSingle}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer"
            >
              Create First CV
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((cv) => {
            const isSelected = selectedIds.includes(cv.id);
            const tplMeta = TEMPLATE_META[cv.templateIndex] || TEMPLATE_META[0];
            return (
              <div
                key={cv.id}
                className={`rounded-2xl bg-slate-900/75 border p-4 flex flex-col gap-3.5 transition-all ${
                  isSelected
                    ? 'border-indigo-400 ring-1 ring-indigo-400/40'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                {/* Top Row: Checkbox + 35×45 Photo + Identity */}
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleSelect(cv.id)}
                    className="mt-0.5 text-slate-400 hover:text-white cursor-pointer shrink-0"
                  >
                    {isSelected ? (
                      <CheckSquare size={16} className="text-indigo-400" />
                    ) : (
                      <Square size={16} />
                    )}
                  </button>

                  <div className="w-12 h-[62px] rounded-[4px] overflow-hidden border border-white/15 bg-slate-950 shrink-0">
                    {cv.data?.personal?.photoUrl ? (
                      <img
                        src={cv.data.personal.photoUrl}
                        alt={cv.candidateName}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : null}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-extrabold text-white truncate">
                      {cv.candidateName || 'Untitled Candidate'}
                    </div>
                    <div className="text-[11px] text-indigo-300 font-medium truncate mt-0.5">
                      {cv.categoryLabel || cv.jobTitle || 'CV'}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1.5 text-[10px] text-slate-400">
                      {cv.passportNo && <span>PP: {cv.passportNo}</span>}
                      <span>{formatDate(cv.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Template Pill */}
                <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-950/70 border border-white/5 text-[11px]">
                  <span className="text-slate-300 truncate">
                    Template: <strong className="text-white">{tplMeta.number} · {tplMeta.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setTemplateModalCv(cv)}
                    className="text-indigo-300 hover:text-indigo-200 font-semibold flex items-center gap-1 shrink-0 ml-2 cursor-pointer"
                  >
                    <LayoutTemplate size={11} /> Change
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onDownloadSingle(cv)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    <Download size={13} /> Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditSavedCV(cv)}
                    title="Edit Details"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold cursor-pointer"
                  >
                    <SlidersHorizontal size={12} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onPreviewSavedCV(cv)}
                    title="Preview & Print"
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <Eye size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedCVById(cv.id)}
                    title="Delete CV"
                    className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Template Side-Preview Modal for Quick Template Switching */}
      {templateModalCv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0F172A] border border-white/15 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Choose Template for {templateModalCv.candidateName}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Live side preview with this candidate&apos;s actual data
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTemplateModalCv(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5">
              <TemplateSidePicker
                selectedIndex={templateModalCv.templateIndex || 0}
                previewData={templateModalCv.data}
                onSelect={async (newIdx) => {
                  await updateSavedCVTemplate(templateModalCv.id, newIdx);
                  setTemplateModalCv((prev) => (prev ? { ...prev, templateIndex: newIdx } : null));
                }}
              />
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTemplateModalCv(null)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
