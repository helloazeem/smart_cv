import React from 'react';
import { Phone, Mail, MapPin, Globe, Link2, Hash, X, Plus } from 'lucide-react';
import { EditableText } from '../context/CVContext';

export const A4Page = ({ children, className = '' }) => (
  <div
    className={`w-[210mm] min-h-[297mm] box-border mx-auto relative overflow-hidden print:overflow-visible print:shadow-none ${className}`}
  >
    {children}
  </div>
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

export const AddBtn = ({ onClick, text, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full mt-2.5 py-1 border border-dashed border-current/25 text-current opacity-40 hover:opacity-100 rounded text-[11px] font-medium transition-opacity print:hidden flex items-center justify-center gap-1 cursor-pointer ${className}`}
  >
    <Plus size={11} />
    <span>{text}</span>
  </button>
);

export const RemoveBtn = ({ onClick, title = 'Remove', className = '' }) => (
  <button
    type="button"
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
      <div className="flex flex-wrap gap-1.5 mt-2">
        {details.map((d, dIdx) => (
          <React.Fragment key={d.id}>
            {(d.col1_label || d.col1_value) && (
              <div className={`inline-flex items-baseline gap-1 px-2 py-0.5 rounded text-[10.5px] ${chipClass}`}>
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
              <div className={`inline-flex items-baseline gap-1 px-2 py-0.5 rounded text-[10.5px] ${chipClass}`}>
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

  if (variant === 'compact') {
    return (
      <div className="mt-1.5 space-y-0.5 text-[10.5px]">
        {details.map((d, dIdx) => (
          <div key={d.id} className="leading-snug">
            {(d.col1_label || d.col1_value) && (
              <span className="mr-2">
                <EditableText
                  tagName="span"
                  className={`${labelClass} mr-1`}
                  value={d.col1_label}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col1_label', val)}
                />
                <EditableText
                  tagName="span"
                  className={valueClass}
                  value={d.col1_value}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col1_value', val)}
                />
              </span>
            )}
            {(d.col2_label || d.col2_value) && (
              <span>
                <EditableText
                  tagName="span"
                  className={`${labelClass} mr-1`}
                  value={d.col2_label}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col2_label', val)}
                />
                <EditableText
                  tagName="span"
                  className={valueClass}
                  value={d.col2_value}
                  onChange={(val) => updateEducationDetail(eduIndex, dIdx, 'col2_value', val)}
                />
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-[11px]">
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
  addClass = 'text-slate-500',
}) => {
  if (!skills || skills.length === 0) return null;
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill, idx) => (
          <span
            key={idx}
            className={`group/item inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-medium leading-tight ${pillClass}`}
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
      {onAdd && <AddBtn text="Add Skill" className={addClass} onClick={onAdd} />}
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
  addClass = 'text-slate-500',
}) => {
  if (!languages || languages.length === 0) return null;
  return (
    <div>
      <div className="space-y-1.5 text-[11px]">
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
      {onAdd && <AddBtn text="Add Language" className={addClass} onClick={onAdd} />}
    </div>
  );
};

