import React from 'react';
import { Mail, Phone, MapPin, Briefcase, GraduationCap, User } from 'lucide-react';
import { useCV, EditableText, PhotoUpload } from '../context/CVContext';

// Helper component to render the Add Button
const AddBtn = ({ onClick, text }) => (
  <button 
    onClick={onClick}
    className="w-full mt-4 py-1.5 border border-dashed border-current opacity-30 hover:opacity-100 rounded text-xs transition-opacity print:hidden flex items-center justify-center gap-1"
  >
    <span>+</span> {text}
  </button>
);

// ---------------------------------------------------------
// TEMPLATE 1: The Original (Dark Navy Sidebar)
// ---------------------------------------------------------
export const Template1 = () => {
  const { data, updatePersonal, updateArray, addItem, updateBullet, addBullet } = useCV();
  return (
    <div className="flex w-full min-h-[297mm] bg-white text-slate-800 shadow-2xl print:shadow-none mx-auto overflow-hidden">
      {/* LEFT SIDEBAR (Dark Navy) */}
      <div className="w-[35%] bg-[#1a2332] text-white p-8 flex flex-col h-full border-r border-slate-700">
        <div className="flex justify-center mb-8">
          <PhotoUpload className="w-40 h-40 rounded-full border-4 border-slate-600/50" />
        </div>
        <div className="mb-8">
          <h2 className="text-sm font-bold tracking-widest text-slate-200 mb-4 border-b border-slate-600 pb-2 uppercase">Contact</h2>
          <div className="space-y-4 text-xs text-slate-300">
            {data.contact.map((c, i) => (
              <div key={c.id} className="flex gap-3 items-start">
                <span className="mt-0.5 opacity-70">{i === 0 ? <Phone size={14}/> : i === 1 ? <Mail size={14}/> : <MapPin size={14}/>}</span>
                <EditableText value={c.value} onChange={(val) => updateArray('contact', i, 'value', val)} className="flex-1 whitespace-pre-wrap" />
              </div>
            ))}
          </div>
          <AddBtn text="Add Contact" onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })} />
        </div>
        <div className="mb-8">
          <h2 className="text-sm font-bold tracking-widest text-slate-200 mb-4 border-b border-slate-600 pb-2 uppercase">Core Competencies</h2>
          <ul className="space-y-3 text-xs text-slate-300">
            {data.competencies.map((comp, i) => (
              <li key={comp.id} className="flex gap-2">
                <span className="text-slate-500">•</span>
                <div className="flex-1">
                  <EditableText tagName="span" className="font-bold text-white mr-1" value={comp.name} onChange={(val) => updateArray('competencies', i, 'name', val)} />
                  <EditableText tagName="span" value={comp.description} onChange={(val) => updateArray('competencies', i, 'description', val)} />
                </div>
              </li>
            ))}
          </ul>
          <AddBtn text="Add Skill" onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'New Skill:', description: 'Desc' })} />
        </div>
        <div>
          <h2 className="text-sm font-bold tracking-widest text-slate-200 mb-4 border-b border-slate-600 pb-2 uppercase">Personal Details</h2>
          <div className="space-y-4 text-xs">
            {data.personalDetails.map((pd, i) => (
              <div key={pd.id}>
                <EditableText className="text-slate-500 font-bold mb-0.5 uppercase tracking-wide" value={pd.label} onChange={(val) => updateArray('personalDetails', i, 'label', val)} />
                <EditableText className="text-slate-300" value={pd.value} onChange={(val) => updateArray('personalDetails', i, 'value', val)} />
              </div>
            ))}
          </div>
          <AddBtn text="Add Detail" onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'LABEL', value: 'Value' })} />
        </div>
      </div>

      {/* RIGHT MAIN CONTENT */}
      <div className="w-[65%] p-8 flex flex-col h-full bg-white">
        <div className="mb-8">
          <EditableText tagName="h1" className="text-4xl font-extrabold text-[#0f172a] tracking-tight mb-2 uppercase" value={data.personal.name} onChange={val => updatePersonal('name', val)} />
          <EditableText tagName="h2" className="text-xl font-semibold text-blue-600" value={data.personal.title} onChange={val => updatePersonal('title', val)} />
        </div>
        <div className="mb-8">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#0f172a] uppercase tracking-wide border-b pb-2 mb-4"><User size={18} className="text-blue-600" />Professional Summary</h3>
          <EditableText className="text-sm text-slate-600 leading-relaxed text-justify" value={data.personal.summary} onChange={val => updatePersonal('summary', val)} />
        </div>
        <div className="mb-8">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#0f172a] uppercase tracking-wide border-b pb-2 mb-4"><Briefcase size={18} className="text-blue-600" />Work Experience</h3>
          <div className="space-y-6">
            {data.experience.map((exp, i) => (
              <div key={exp.id} className="relative group">
                <div className="flex justify-between items-baseline mb-1">
                  <EditableText tagName="h4" className="font-bold text-[15px] text-[#0f172a]" value={exp.title} onChange={val => updateArray('experience', i, 'title', val)} />
                  <EditableText className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full" value={exp.date} onChange={val => updateArray('experience', i, 'date', val)} />
                </div>
                <div className="flex items-center gap-1 text-sm text-slate-500 mb-3">
                  <Briefcase size={14} className="opacity-60" />
                  <EditableText value={exp.company} onChange={val => updateArray('experience', i, 'company', val)} />
                </div>
                <ul className="space-y-1.5 text-[13px] text-slate-600">
                  {exp.bullets.map((b, bIdx) => (
                    <li key={b.id} className="flex gap-2"><span className="text-slate-400 mt-0.5">•</span><EditableText className="flex-1" value={b.text} onChange={val => updateBullet(i, bIdx, val)} /></li>
                  ))}
                </ul>
                <AddBtn text="Add Bullet" onClick={() => addBullet(i)} />
              </div>
            ))}
          </div>
          <AddBtn text="Add Experience" onClick={() => addItem('experience', { id: Date.now().toString(), title: 'New Role', company: 'Company', date: 'Date', bullets: [] })} />
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-[#0f172a] uppercase tracking-wide border-b pb-2 mb-4"><GraduationCap size={18} className="text-blue-600" />Education</h3>
          <div className="space-y-6">
            {data.education.map((edu, i) => (
              <div key={edu.id} className="relative group">
                <div className="flex justify-between items-baseline mb-1">
                  <EditableText tagName="h4" className="font-bold text-[15px] text-[#0f172a]" value={edu.degree} onChange={val => updateArray('education', i, 'degree', val)} />
                  <EditableText className="text-xs text-slate-500" value={edu.session} onChange={val => updateArray('education', i, 'session', val)} />
                </div>
                <EditableText className="text-sm text-slate-600 mb-3" value={edu.school} onChange={val => updateArray('education', i, 'school', val)} />
                {edu.details && edu.details.length > 0 && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-1.5 text-[11px] text-slate-600">
                    {edu.details.map((d, dIdx) => (
                      <React.Fragment key={d.id}>
                        <div className="col-span-1 flex gap-1"><span className="font-bold text-slate-800">{d.col1_label}</span><span>{d.col1_value}</span></div>
                        {d.col2_label ? <div className="col-span-1 flex gap-1"><span className="font-bold text-slate-800">{d.col2_label}</span><span>{d.col2_value}</span></div> : <div className="col-span-1"></div>}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <AddBtn text="Add Education" onClick={() => addItem('education', { id: Date.now().toString(), degree: 'Degree', school: 'School', session: 'Session', details: [] })} />
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------
// TEMPLATE 2: Clean Minimal (All White, Top Header)
// ---------------------------------------------------------
export const Template2 = () => {
  const { data, updatePersonal, updateArray, addItem, updateBullet, addBullet } = useCV();
  return (
    <div className="w-full min-h-[297mm] bg-white text-slate-800 shadow-2xl print:shadow-none mx-auto overflow-hidden p-8">
      {/* Top Header */}
      <div className="flex gap-8 items-center border-b-2 border-slate-900 pb-8 mb-8">
        <PhotoUpload className="w-28 h-28 rounded-lg" />
        <div className="flex-1">
          <EditableText tagName="h1" className="text-4xl font-bold tracking-tight text-slate-900 uppercase" value={data.personal.name} onChange={val => updatePersonal('name', val)} />
          <EditableText tagName="h2" className="text-xl text-slate-500 font-medium mt-1 uppercase tracking-widest" value={data.personal.title} onChange={val => updatePersonal('title', val)} />
        </div>
        <div className="text-right text-xs text-slate-600 space-y-1">
          {data.contact.map((c, i) => (
            <EditableText key={c.id} value={c.value} onChange={(val) => updateArray('contact', i, 'value', val)} className="whitespace-pre-wrap" />
          ))}
          <AddBtn text="Add Contact" onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })} />
        </div>
      </div>
      <div className="flex gap-12">
        {/* Left Column */}
        <div className="w-[65%] flex flex-col gap-8">
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-3 border-b pb-1">Professional Summary</h3>
            <EditableText className="text-sm leading-relaxed text-slate-700 text-justify" value={data.personal.summary} onChange={val => updatePersonal('summary', val)} />
          </section>
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-4 border-b pb-1">Work Experience</h3>
            <div className="space-y-6">
              {data.experience.map((exp, i) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-baseline mb-1">
                    <EditableText tagName="h4" className="font-bold text-base text-slate-900" value={exp.title} onChange={val => updateArray('experience', i, 'title', val)} />
                    <EditableText className="text-xs text-slate-500 font-medium" value={exp.date} onChange={val => updateArray('experience', i, 'date', val)} />
                  </div>
                  <EditableText className="text-sm text-slate-600 italic mb-2" value={exp.company} onChange={val => updateArray('experience', i, 'company', val)} />
                  <ul className="list-disc pl-4 text-[13px] text-slate-700 space-y-1">
                    {exp.bullets.map((b, bIdx) => (
                      <li key={b.id}><EditableText value={b.text} onChange={val => updateBullet(i, bIdx, val)} /></li>
                    ))}
                  </ul>
                  <AddBtn text="Add Bullet" onClick={() => addBullet(i)} />
                </div>
              ))}
            </div>
            <AddBtn text="Add Experience" onClick={() => addItem('experience', { id: Date.now().toString(), title: 'New Role', company: 'Company', date: 'Date', bullets: [] })} />
          </section>
        </div>
        {/* Right Column */}
        <div className="w-[35%] flex flex-col gap-8">
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-4 border-b pb-1">Core Competencies</h3>
            <div className="space-y-3">
              {data.competencies.map((comp, i) => (
                <div key={comp.id} className="text-xs">
                  <EditableText tagName="strong" className="text-slate-900 block" value={comp.name} onChange={(val) => updateArray('competencies', i, 'name', val)} />
                  <EditableText className="text-slate-600" value={comp.description} onChange={(val) => updateArray('competencies', i, 'description', val)} />
                </div>
              ))}
            </div>
            <AddBtn text="Add Skill" onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'New Skill:', description: 'Desc' })} />
          </section>
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-4 border-b pb-1">Education</h3>
            <div className="space-y-4">
              {data.education.map((edu, i) => (
                <div key={edu.id} className="text-xs">
                  <EditableText tagName="strong" className="text-slate-900 block text-sm" value={edu.degree} onChange={val => updateArray('education', i, 'degree', val)} />
                  <EditableText className="text-slate-600 block italic mb-1" value={edu.school} onChange={val => updateArray('education', i, 'school', val)} />
                  <EditableText className="text-slate-500 block mb-2" value={edu.session} onChange={val => updateArray('education', i, 'session', val)} />
                  {edu.details && edu.details.map((d) => (
                    <div key={d.id} className="text-[10px] text-slate-500 mt-1">
                      {d.col1_label} {d.col1_value} <br/> {d.col2_label} {d.col2_value}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <AddBtn text="Add Education" onClick={() => addItem('education', { id: Date.now().toString(), degree: 'Degree', school: 'School', session: 'Session', details: [] })} />
          </section>
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-4 border-b pb-1">Personal Details</h3>
            <div className="space-y-2 text-xs">
              {data.personalDetails.map((pd, i) => (
                <div key={pd.id}>
                  <EditableText className="text-slate-800 font-bold uppercase" value={pd.label} onChange={(val) => updateArray('personalDetails', i, 'label', val)} />
                  <EditableText className="text-slate-600" value={pd.value} onChange={(val) => updateArray('personalDetails', i, 'value', val)} />
                </div>
              ))}
            </div>
            <AddBtn text="Add Detail" onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'LABEL', value: 'Value' })} />
          </section>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------
// Helper generic Template generator for Templates 3-10
// We can apply different font/color themes to Template 2's structure
// ---------------------------------------------------------
const createThemedTemplate = (themeClass) => {
  return function ThemedTemplate() {
    return (
      <div className={themeClass}>
        <Template2 />
      </div>
    );
  };
};

export const Template3 = createThemedTemplate('font-serif text-[#064e3b] *:text-[#064e3b]'); // Emerald theme
export const Template4 = createThemedTemplate('font-mono text-[#4c1d95]'); // Purple Mono theme
export const Template5 = createThemedTemplate('font-sans text-[#7f1d1d]'); // Red accent theme
export const Template6 = createThemedTemplate('font-serif bg-[#f8fafc] text-slate-900'); // Slate theme
export const Template7 = createThemedTemplate('font-sans bg-[#fffbeb] text-[#78350f]'); // Amber/Brown theme
export const Template8 = createThemedTemplate('font-serif bg-white text-[#1e3a8a]'); // Blue classic theme
export const Template9 = createThemedTemplate('font-mono bg-[#fdf2f8] text-[#831843]'); // Pink Mono theme
export const Template10 = createThemedTemplate('font-sans bg-white text-[#111827]'); // Pure black/white

// Array to easily map them in the switcher
export const allTemplatesList = [
  Template1, Template2, Template3, Template4, Template5, 
  Template6, Template7, Template8, Template9, Template10
];
