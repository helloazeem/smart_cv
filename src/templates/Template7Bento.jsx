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

export default function Template7Bento() {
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
      className="text-slate-800 font-jakarta"
      pageBgStyle={{ backgroundColor: '#F1F5F9' }}
      accentColor="#2563EB"
      headerInsetClass="left-0 right-0 px-6"
    >
      <div className="p-6 flex flex-col gap-3.5">
      {/* HERO BENTO CARD */}
      <header className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-5">
          <PhotoUpload className="w-22 h-22 rounded-2xl ring-2 ring-blue-100" />
          <div className="flex-1">
            <div className="flex items-baseline justify-between gap-4 flex-wrap">
              <div>
                <EditableText
                  tagName="h1"
                  className="text-[28px] font-extrabold text-slate-900 tracking-tight leading-none uppercase"
                  value={data.personal.name}
                  onChange={(val) => updatePersonal('name', val)}
                />
                <EditableText
                  tagName="p"
                  className="text-[14px] font-semibold text-[#2563EB] mt-1.5"
                  value={data.personal.title}
                  onChange={(val) => updatePersonal('title', val)}
                />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
                Curriculum Vitae
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {data.contact.map((c, i) => (
                <div
                  key={c.id}
                  className="group/item inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1 text-[10.5px] text-slate-700"
                >
                  <ContactIcon icon={c.icon} value={c.value} index={i} size={11} className="text-[#2563EB] shrink-0" />
                  <EditableText
                    value={c.value.replace(/\n/g, ', ')}
                    onChange={(val) => updateArray('contact', i, 'value', val)}
                    className="font-medium"
                  />
                  <RemoveBtn onClick={() => removeItem('contact', i)} className="text-slate-400" />
                </div>
              ))}
              <button
                type="button"
                onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
                className="text-[10.5px] text-blue-600 hover:text-blue-800 px-2 py-1 print:hidden cursor-pointer"
              >
                + Add
              </button>
            </div>
          </div>
        </div>

        <div className="pt-3.5 border-t border-slate-100">
          <EditableText
            className="text-[12px] text-slate-600 leading-[1.68]"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </div>
      </header>

      {/* BENTO BODY GRID */}
      <div className="grid grid-cols-12 gap-3.5">
        {/* LEFT COLUMN (8 cols): Experience + Education */}
        <div data-cv-column className="col-span-8 flex flex-col gap-3.5">
          {/* Experience Bento Card */}
          <section className="group/sec bg-white rounded-2xl border border-slate-200/90 p-4.5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[11px] font-bold tracking-[0.18em] text-slate-900 uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                Work Experience
              </h3>
            </div>
            <div className="space-y-5">
              {data.experience.map((exp, i) => (
                <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <EditableText
                        tagName="h4"
                        className="text-[14.5px] font-bold text-slate-900"
                        value={exp.title}
                        onChange={(val) => updateArray('experience', i, 'title', val)}
                      />
                      <EditableText
                        className="text-[12px] font-semibold text-[#2563EB]"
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
                        className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md"
                        value={exp.date}
                        onChange={(val) => updateArray('experience', i, 'date', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('experience', i)} className="text-slate-400" />
                    </div>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-[11.8px] text-slate-600 leading-[1.55]">
                    {exp.bullets.map((b, bIdx) => (
                      <li key={b.id} className="group/item flex items-start gap-2">
                        <span className="text-[#2563EB] mt-0.5 shrink-0">•</span>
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
                  bullets: [{ id: `${Date.now()}-b`, text: 'Key accomplishment.' }],
                })
              }
            />
          </section>

          {/* Education Bento Card */}
          <section data-cv-block className="group/sec bg-white rounded-2xl border border-slate-200/90 p-4.5 shadow-xs">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-slate-900 uppercase flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              Education
            </h3>
            <div className="space-y-4">
              {data.education.map((edu, i) => (
                <div key={edu.id} className="group/item print-avoid-break">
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
                        className="text-[10px] font-medium text-slate-500"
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
                    chipClass="bg-slate-50 border border-slate-200/80 text-slate-700"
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
        </div>

        {/* RIGHT COLUMN (4 cols): Competencies + Personal Details */}
        <aside data-cv-column className="col-span-4 flex flex-col gap-3.5">
          <section data-cv-block className="group/sec bg-white rounded-2xl border border-slate-200/90 p-4.5 shadow-xs">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-slate-900 uppercase flex items-center gap-2 mb-3.5">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              Competencies
            </h3>
            <div className="space-y-3">
              {data.competencies.map((comp, i) => (
                <div key={comp.id} className="group/item bg-slate-50/90 rounded-xl p-3 border border-slate-100">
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
              onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Skill:', description: 'Details' })}
            />
            {data.skills?.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <EditableSkillPills
                  skills={data.skills}
                  onUpdate={updateSkill}
                  onRemove={removeSkill}
                  onAdd={() => addSkill('New Skill')}
                  pillClass="bg-blue-50 text-blue-800 border border-blue-100"
                  addClass="text-slate-500"
                />
              </div>
            )}
          </section>

          {data.languages?.length > 0 && (
            <section data-cv-block className="bg-white rounded-2xl border border-slate-200/90 p-4.5 shadow-xs">
              <h3 className="text-[11px] font-bold tracking-[0.18em] text-slate-900 uppercase flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                Languages (CEFR)
              </h3>
              <EditableLanguagesList
                languages={data.languages}
                onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                onRemove={(idx) => removeItem('languages', idx)}
                onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                nameClass="font-semibold text-slate-900"
                levelClass="text-slate-500"
                addClass="text-slate-500"
              />
            </section>
          )}

          <section data-cv-block className="group/sec bg-[#0F172A] text-white rounded-2xl p-4.5 shadow-xs">
            <h3 className="text-[10.5px] font-bold tracking-[0.18em] text-blue-300 uppercase mb-3">
              Personal Details
            </h3>
            <div className="space-y-2.5 text-[11.5px]">
              {data.personalDetails.map((pd, i) => (
                <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                  <div>
                    <EditableText
                      className="text-[9.5px] font-semibold tracking-wider text-slate-400 uppercase"
                      value={pd.label}
                      onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                    />
                    <EditableText
                      className="text-white font-medium mt-0.5"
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
              className="text-slate-300"
              onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
            />
          </section>
        </aside>
      </div>
      </div>
    </A4Page>
  );
}
