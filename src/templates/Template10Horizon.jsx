import { useCV, EditableText, PhotoUpload } from '../context/CVContext';
import {
  A4Page,
  ContactIcon,
  AddBtn,
  RemoveBtn,
  EditableEduDetails,
  EditableSkillPills,
  EditableLanguagesList,
} from './shared';

const SectionHeading = ({ children }) => (
  <h3 className="text-[11px] font-extrabold tracking-[0.2em] text-[#1E3A8A] uppercase border-b-[1.5px] border-[#1E3A8A] pb-1 mb-3">
    {children}
  </h3>
);

export default function Template10Horizon() {
  const {
    data,
    updatePersonal,
    updateArray,
    addItem,
    removeItem,
    addSkill,
    updateSkill,
    removeSkill,
    updateBullet,
    addBullet,
    removeBullet,
    updateEducationDetail,
  } = useCV();

  return (
    <A4Page
      className="bg-white text-slate-800 font-sans"
      accentColor="#1E3A8A"
      headerInsetClass="left-0 right-0 px-10"
    >
      <div className="px-10 py-7 flex flex-col gap-4">
      {/* FORTUNE-500 ATS EXECUTIVE HEADER */}
      <header className="flex items-center justify-between gap-6 pb-5 border-b border-slate-300">
        <div className="flex-1">
          <EditableText
            tagName="h1"
            className="font-baskerville text-[28px] font-bold text-[#0F172A] tracking-tight leading-tight uppercase"
            value={data.personal.name}
            onChange={(val) => updatePersonal('name', val)}
          />
          <EditableText
            tagName="p"
            className="text-[13.5px] font-semibold text-[#1E3A8A] tracking-wide uppercase mt-1"
            value={data.personal.title}
            onChange={(val) => updatePersonal('title', val)}
          />
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
            {data.contact.map((c, i) => (
              <div key={c.id} className="group/item flex items-center gap-1.5">
                <ContactIcon icon={c.icon} value={c.value} index={i} size={11} className="text-[#1E3A8A] shrink-0" />
                <EditableText
                  value={c.value.replace(/\n/g, ', ')}
                  onChange={(val) => updateArray('contact', i, 'value', val)}
                />
                <RemoveBtn onClick={() => removeItem('contact', i)} className="text-slate-400" />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
              className="text-[10px] text-[#1E3A8A] hover:underline print:hidden cursor-pointer"
            >
              + Add
            </button>
          </div>
        </div>
        <PhotoUpload className="w-20 h-20 rounded-full ring-2 ring-slate-200 shrink-0" />
      </header>

      {/* PROFESSIONAL SUMMARY */}
      <section>
        <SectionHeading>Professional Summary</SectionHeading>
        <EditableText
          className="text-[12.2px] text-slate-700 leading-[1.68] text-justify"
          value={data.personal.summary}
          onChange={(val) => updatePersonal('summary', val)}
        />
      </section>

      {/* CORE COMPETENCIES (2-COLUMN MATRIX) */}
      <section data-cv-block className="group/sec">
        <SectionHeading>Core Competencies</SectionHeading>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-[11.8px]">
          {data.competencies.map((comp, i) => (
            <div key={comp.id} className="group/item flex items-start gap-2 leading-snug">
              <span className="text-[#1E3A8A] font-bold mt-0.5 shrink-0">▪</span>
              <div className="flex-1">
                <EditableText
                  tagName="span"
                  className="font-bold text-slate-900 mr-1"
                  value={comp.name}
                  onChange={(val) => updateArray('competencies', i, 'name', val)}
                />
                <EditableText
                  tagName="span"
                  className="text-slate-600"
                  value={comp.description}
                  onChange={(val) => updateArray('competencies', i, 'description', val)}
                />
              </div>
              <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-slate-400" />
            </div>
          ))}
        </div>
        <AddBtn
          text="Add Competency"
          className="text-slate-500"
          onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Competency:', description: 'Details' })}
        />
        {data.skills?.length > 0 && (
          <div className="mt-2.5">
            <EditableSkillPills
              skills={data.skills}
              onUpdate={updateSkill}
              onRemove={removeSkill}
              onAdd={() => addSkill('New Skill')}
              pillClass="bg-slate-100 text-slate-800 border border-slate-200"
              addClass="text-slate-500"
            />
          </div>
        )}
      </section>

      {/* PROFESSIONAL EXPERIENCE */}
      <section>
        <SectionHeading>Professional Experience</SectionHeading>
        <div className="space-y-4.5">
          {data.experience.map((exp, i) => (
            <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <EditableText
                    tagName="h4"
                    className="text-[14px] font-bold text-slate-900"
                    value={exp.title}
                    onChange={(val) => updateArray('experience', i, 'title', val)}
                  />
                  <span className="text-slate-400">|</span>
                  <EditableText
                    className="text-[12.5px] font-semibold text-[#1E3A8A]"
                    value={exp.company}
                    onChange={(val) => updateArray('experience', i, 'company', val)}
                  />
                  {exp.location && (
                    <EditableText
                      className="text-[11px] text-slate-500"
                      value={`— ${exp.location}`}
                      onChange={(val) => updateArray('experience', i, 'location', val.replace(/^—\s*/, ''))}
                    />
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <EditableText
                    className="text-[11px] font-semibold text-slate-600"
                    value={exp.date}
                    onChange={(val) => updateArray('experience', i, 'date', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('experience', i)} className="text-slate-400" />
                </div>
              </div>
              <ul className="mt-2 space-y-1 text-[12px] text-slate-700 leading-[1.55] pl-1">
                {exp.bullets.map((b, bIdx) => (
                  <li key={b.id} className="group/item flex items-start gap-2">
                    <span className="text-slate-400 mt-0.5 shrink-0">•</span>
                    <EditableText
                      className="flex-1"
                      value={b.text}
                      onChange={(val) => updateBullet(i, bIdx, val)}
                    />
                    <RemoveBtn onClick={() => removeBullet(i, bIdx)} className="text-slate-400" />
                  </li>
                ))}
              </ul>
              <AddBtn text="Add Bullet" className="text-slate-500" onClick={() => addBullet(i)} />
            </div>
          ))}
        </div>
        <AddBtn
          text="Add Experience"
          className="text-slate-500"
          onClick={() =>
            addItem('experience', {
              id: Date.now().toString(),
              title: 'New Position',
              company: 'Organization',
              date: '2024 – Present',
              bullets: [{ id: `${Date.now()}-b`, text: 'Quantified achievement.' }],
            })
          }
        />
      </section>

      {/* EDUCATION */}
      <section data-cv-block className="group/sec">
        <SectionHeading>Education</SectionHeading>
        <div className="space-y-3.5">
          {data.education.map((edu, i) => (
            <div key={edu.id} className="group/item print-avoid-break">
              <div className="flex items-baseline justify-between gap-2">
                <EditableText
                  tagName="h4"
                  className="text-[13.5px] font-bold text-slate-900"
                  value={edu.degree}
                  onChange={(val) => updateArray('education', i, 'degree', val)}
                />
                <div className="flex items-center gap-1 shrink-0">
                  <EditableText
                    className="text-[11px] font-medium text-slate-600"
                    value={edu.session}
                    onChange={(val) => updateArray('education', i, 'session', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('education', i)} className="text-slate-400" />
                </div>
              </div>
              <EditableText
                className="text-[12px] text-slate-600 mt-0.5"
                value={edu.school}
                onChange={(val) => updateArray('education', i, 'school', val)}
              />
              <EditableEduDetails
                details={edu.details}
                eduIndex={i}
                updateEducationDetail={updateEducationDetail}
                variant="grid"
                labelClass="font-semibold text-slate-900"
                valueClass="text-slate-600"
              />
            </div>
          ))}
        </div>
        <AddBtn
          text="Add Education"
          className="text-slate-500"
          onClick={() =>
            addItem('education', { id: Date.now().toString(), degree: 'Degree', school: 'School', session: 'Session', details: [] })
          }
        />
      </section>

      {/* LANGUAGES (CEFR) */}
      {data.languages?.length > 0 && (
        <section data-cv-block>
          <SectionHeading>Languages (CEFR)</SectionHeading>
          <EditableLanguagesList
            languages={data.languages}
            onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
            onRemove={(idx) => removeItem('languages', idx)}
            onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
            nameClass="font-bold text-slate-900"
            levelClass="text-slate-600"
            addClass="text-slate-500"
          />
        </section>
      )}

      {/* PERSONAL DETAILS FOOTER BAR */}
      <section data-cv-block className="group/sec pt-1">
        <SectionHeading>Personal Details</SectionHeading>
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-[11.5px]">
          {data.personalDetails.map((pd, i) => (
            <div key={pd.id} className="group/item flex items-baseline gap-1.5">
              <EditableText
                tagName="span"
                className="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                value={`${pd.label}:`}
                onChange={(val) => updateArray('personalDetails', i, 'label', val.replace(/:$/, ''))}
              />
              <EditableText
                tagName="span"
                className="text-slate-900 font-semibold"
                value={pd.value}
                onChange={(val) => updateArray('personalDetails', i, 'value', val)}
              />
              <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-slate-400" />
            </div>
          ))}
        </div>
        <AddBtn
          text="Add Personal Detail"
          className="text-slate-500"
          onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
        />
      </section>
      </div>
    </A4Page>
  );
}
