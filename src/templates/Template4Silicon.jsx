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

export default function Template4Silicon() {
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
      className="bg-white text-slate-800 font-jakarta"
      accentColor="#4F46E5"
      headerInsetClass="left-0 right-0 px-9"
    >
      {/* TOP INDIGO ACCENT STRIPE */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#3B82F6]" />

      <div className="px-9 py-6 flex flex-col gap-5">
        {/* MODERN TECH HEADER */}
        <header className="flex items-center justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-5">
            <PhotoUpload className="w-20 h-20 rounded-2xl ring-2 ring-indigo-100 shadow-sm" />
            <div>
              <EditableText
                tagName="h1"
                className="text-[30px] font-extrabold text-slate-900 tracking-tight leading-none"
                value={data.personal.name}
                onChange={(val) => updatePersonal('name', val)}
              />
              <div className="mt-2 inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                <EditableText
                  tagName="h2"
                  className="text-[14px] font-semibold text-[#4F46E5]"
                  value={data.personal.title}
                  onChange={(val) => updatePersonal('title', val)}
                />
              </div>
            </div>
          </div>

          <div className="text-right space-y-1.5 text-[11px] text-slate-600 max-w-[230px]">
            {data.contact.map((c, i) => (
              <div key={c.id} className="group/item flex items-center justify-end gap-2">
                <RemoveBtn onClick={() => removeItem('contact', i)} className="text-slate-400" />
                <EditableText
                  value={c.value.replace(/\n/g, ', ')}
                  onChange={(val) => updateArray('contact', i, 'value', val)}
                  className="font-medium text-right"
                />
                <ContactIcon icon={c.icon} value={c.value} index={i} size={12} className="text-[#4F46E5] shrink-0" />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
              className="text-[10px] font-mono-code text-indigo-500 hover:text-indigo-700 print:hidden cursor-pointer"
            >
              + add contact
            </button>
          </div>
        </header>

        {/* SUMMARY */}
        <section>
          <div className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4F46E5] mb-2">
            // Summary
          </div>
          <EditableText
            className="text-[12.5px] text-slate-600 leading-[1.7]"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </section>

        {/* TWO-COLUMN BODY WITH VERTICAL TIMELINE */}
        <div className="grid grid-cols-12 gap-7">
          {/* LEFT TIMELINE (8 cols) */}
          <div data-cv-column className="col-span-8 space-y-5">
            {/* Experience Timeline */}
            <section>
              <div className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4F46E5] mb-4">
                // Experience
              </div>
              <div className="relative pl-5 border-l-2 border-indigo-100 space-y-6">
                {data.experience.map((exp, i) => (
                  <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break relative">
                    {/* Timeline Node */}
                    <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-[#4F46E5] ring-4 ring-indigo-50" />
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <EditableText
                          tagName="h4"
                          className="text-[14.5px] font-bold text-slate-900"
                          value={exp.title}
                          onChange={(val) => updateArray('experience', i, 'title', val)}
                        />
                        <EditableText
                          className="text-[12px] font-semibold text-slate-500"
                          value={exp.company}
                          onChange={(val) => updateArray('experience', i, 'company', val)}
                        />
                        {exp.location && (
                          <EditableText
                            className="text-[11px] text-slate-400"
                            value={exp.location}
                            onChange={(val) => updateArray('experience', i, 'location', val)}
                          />
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <EditableText
                          className="font-mono-code text-[10px] font-medium text-[#4F46E5] bg-[#EEF2FF] px-2.5 py-0.5 rounded-full"
                          value={exp.date}
                          onChange={(val) => updateArray('experience', i, 'date', val)}
                        />
                        <RemoveBtn onClick={() => removeItem('experience', i)} className="text-slate-400" />
                      </div>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-[12px] text-slate-600 leading-[1.55]">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={b.id} className="group/item flex items-start gap-2">
                          <span className="text-indigo-400 mt-0.5 shrink-0">•</span>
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
                    title: 'New Role',
                    company: 'Company',
                    date: '2024 – Present',
                    bullets: [{ id: `${Date.now()}-b`, text: 'Impact highlight.' }],
                  })
                }
              />
            </section>

            {/* Education Timeline */}
            <section>
              <div className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4F46E5] mb-4">
                // Education
              </div>
              <div className="relative pl-5 border-l-2 border-indigo-100 space-y-5">
                {data.education.map((edu, i) => (
                  <div key={edu.id} data-cv-block className="group/item print-avoid-break relative">
                    <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-white border-2 border-[#4F46E5]" />
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <EditableText
                          tagName="h4"
                          className="text-[13.5px] font-bold text-slate-900"
                          value={edu.degree}
                          onChange={(val) => updateArray('education', i, 'degree', val)}
                        />
                        <EditableText
                          className="text-[12px] text-slate-600 mt-0.5"
                          value={edu.school}
                          onChange={(val) => updateArray('education', i, 'school', val)}
                        />
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <EditableText
                          className="font-mono-code text-[10px] text-slate-500"
                          value={edu.session}
                          onChange={(val) => updateArray('education', i, 'session', val)}
                        />
                        <RemoveBtn onClick={() => removeItem('education', i)} className="text-slate-400" />
                      </div>
                    </div>
                    <EditableEduDetails
                      details={edu.details}
                      eduIndex={i}
                      updateEducationDetail={updateEducationDetail}
                      variant="chips"
                      chipClass="bg-[#EEF2FF]/70 border border-indigo-100 text-slate-700"
                      labelClass="font-semibold text-[#3730A3]"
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
          </div>

          {/* RIGHT SKILLS & DETAILS (4 cols) */}
          <aside data-cv-column className="col-span-4 space-y-4">
            <section data-cv-block className="group/sec">
              <div className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4F46E5] mb-3">
                // Competencies
              </div>
              <div className="space-y-2.5">
                {data.competencies.map((comp, i) => (
                  <div
                    key={comp.id}
                    className="group/item rounded-lg bg-[#F8FAFC] border border-slate-200/80 p-3"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <EditableText
                        className="text-[11.5px] font-bold text-slate-900"
                        value={comp.name}
                        onChange={(val) => updateArray('competencies', i, 'name', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-slate-400" />
                    </div>
                    <EditableText
                      className="text-[11px] text-slate-600 mt-0.5 leading-snug"
                      value={comp.description}
                      onChange={(val) => updateArray('competencies', i, 'description', val)}
                    />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Add Skill"
                className="text-slate-500"
                onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'New Skill:', description: 'Details' })}
              />
            </section>

            {data.skills?.length > 0 && (
              <section data-cv-block>
                <div className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4F46E5] mb-3">
                  // Skills
                </div>
                <EditableSkillPills
                  skills={data.skills}
                  onUpdate={updateSkill}
                  onRemove={removeSkill}
                  onAdd={() => addSkill('New Skill')}
                  pillClass="bg-[#EEF2FF] text-[#3730A3] border border-indigo-200/70"
                  addClass="text-slate-500"
                />
              </section>
            )}

            {data.languages?.length > 0 && (
              <section data-cv-block>
                <div className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4F46E5] mb-3">
                  // Languages
                </div>
                <EditableLanguagesList
                  languages={data.languages}
                  onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                  onRemove={(idx) => removeItem('languages', idx)}
                  onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                  nameClass="font-semibold text-slate-800"
                  levelClass="font-mono-code text-[10px] text-slate-500"
                  addClass="text-slate-500"
                />
              </section>
            )}

            <section data-cv-block className="group/sec">
              <div className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4F46E5] mb-3">
                // Personal
              </div>
              <div className="rounded-lg border border-slate-200/80 divide-y divide-slate-100">
                {data.personalDetails.map((pd, i) => (
                  <div key={pd.id} className="group/item px-3 py-2.5 flex items-start justify-between gap-1">
                    <div>
                      <EditableText
                        className="font-mono-code text-[9.5px] uppercase text-slate-400"
                        value={pd.label}
                        onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                      />
                      <EditableText
                        className="text-[11.5px] font-semibold text-slate-800 mt-0.5"
                        value={pd.value}
                        onChange={(val) => updateArray('personalDetails', i, 'value', val)}
                      />
                    </div>
                    <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-slate-400" />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Add Detail"
                className="text-slate-500"
                onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'LABEL', value: 'Value' })}
              />
            </section>
          </aside>
        </div>
      </div>
    </A4Page>
  );
}
