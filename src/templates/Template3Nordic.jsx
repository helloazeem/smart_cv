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

export default function Template3Nordic() {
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
      className="bg-white text-slate-800 font-dm"
      accentColor="#0D9488"
      headerInsetClass="left-0 right-0 px-9"
    >
      <div className="flex flex-col">
      {/* FULL-BLEED FJORD TEAL HERO BANNER */}
      <header className="bg-[#0F353B] text-white px-9 py-6 flex items-center gap-6 relative overflow-hidden">
        {/* Subtle geometric accent */}
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#14B8A6]/10 pointer-events-none" />
        <PhotoUpload className="w-28 h-28 rounded-2xl ring-2 ring-[#5EEAD4]/40 shadow-lg relative z-10" />
        <div className="flex-1 relative z-10">
          <EditableText
            tagName="h1"
            className="font-outfit text-[32px] font-bold tracking-tight text-white leading-tight uppercase"
            value={data.personal.name}
            onChange={(val) => updatePersonal('name', val)}
          />
          <EditableText
            tagName="p"
            className="font-outfit text-[15px] font-medium text-[#5EEAD4] mt-1 tracking-wide"
            value={data.personal.title}
            onChange={(val) => updatePersonal('title', val)}
          />
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px] text-teal-100/90">
            {data.contact.map((c, i) => (
              <div key={c.id} className="group/item flex items-center gap-1.5">
                <ContactIcon icon={c.icon} value={c.value} index={i} size={12} className="text-[#5EEAD4] shrink-0" />
                <EditableText
                  value={c.value.replace(/\n/g, ', ')}
                  onChange={(val) => updateArray('contact', i, 'value', val)}
                />
                <RemoveBtn onClick={() => removeItem('contact', i)} className="text-teal-200/70" />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
              className="text-[10.5px] text-teal-200/70 hover:text-white print:hidden cursor-pointer"
            >
              + Add
            </button>
          </div>
        </div>
      </header>

      {/* SUMMARY CALLOUT BAND */}
      <div className="bg-[#F0FDFA] border-b border-teal-100 px-10 py-4">
        <EditableText
          className="text-[12.5px] text-slate-700 leading-[1.68]"
          value={data.personal.summary}
          onChange={(val) => updatePersonal('summary', val)}
        />
      </div>

      {/* 2-COLUMN BODY (63% / 37%) */}
      <div className="flex px-9 py-6 gap-7">
        {/* LEFT MAIN COLUMN */}
        <main data-cv-column className="w-[63%] flex flex-col gap-5">
          <section>
            <h3 className="font-outfit text-[12px] font-bold tracking-[0.18em] text-[#0F353B] uppercase flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-sm bg-[#0D9488]" />
              Work Experience
            </h3>
            <div className="space-y-5">
              {data.experience.map((exp, i) => (
                <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <EditableText
                        tagName="h4"
                        className="font-outfit text-[15px] font-bold text-slate-900"
                        value={exp.title}
                        onChange={(val) => updateArray('experience', i, 'title', val)}
                      />
                      <EditableText
                        className="text-[12.5px] font-semibold text-[#0D9488]"
                        value={exp.company}
                        onChange={(val) => updateArray('experience', i, 'company', val)}
                      />
                      {exp.location && (
                        <EditableText
                          className="text-[11px] text-slate-500"
                          value={exp.location}
                          onChange={(val) => updateArray('experience', i, 'location', val)}
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <EditableText
                        className="text-[10.5px] font-semibold text-[#0F353B] bg-[#CCFBF1] px-2.5 py-0.5 rounded-md"
                        value={exp.date}
                        onChange={(val) => updateArray('experience', i, 'date', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('experience', i)} className="text-slate-400" />
                    </div>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-[12px] text-slate-600 leading-[1.55]">
                    {exp.bullets.map((b, bIdx) => (
                      <li key={b.id} className="group/item flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]/70 mt-1.5 shrink-0" />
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
                  bullets: [{ id: `${Date.now()}-b`, text: 'Key responsibility.' }],
                })
              }
            />
          </section>

          {/* Education */}
          <section>
            <h3 className="font-outfit text-[12px] font-bold tracking-[0.18em] text-[#0F353B] uppercase flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-sm bg-[#0D9488]" />
              Education
            </h3>
            <div className="space-y-4">
              {data.education.map((edu, i) => (
                <div key={edu.id} data-cv-block className="group/item print-avoid-break border-l-2 border-[#0D9488]/40 pl-4">
                  <div className="flex items-start justify-between gap-2">
                    <EditableText
                      tagName="h4"
                      className="font-outfit text-[14px] font-bold text-slate-900"
                      value={edu.degree}
                      onChange={(val) => updateArray('education', i, 'degree', val)}
                    />
                    <div className="flex items-center gap-1 shrink-0">
                      <EditableText
                        className="text-[10.5px] font-medium text-slate-500"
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
                    variant="chips"
                    chipClass="bg-slate-100 text-slate-700"
                    labelClass="font-semibold text-[#0F353B]"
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
        </main>

        {/* RIGHT TINTED SIDEBAR CARDS */}
        <aside data-cv-column className="w-[37%] flex flex-col gap-4">
          {/* Core Competencies Card */}
          <section data-cv-block className="group/sec bg-slate-50 border border-slate-200/80 rounded-xl p-4">
            <h3 className="font-outfit text-[11px] font-bold tracking-[0.18em] text-[#0F353B] uppercase mb-3.5 pb-2 border-b border-slate-200">
              Core Competencies
            </h3>
            <div className="space-y-3">
              {data.competencies.map((comp, i) => (
                <div key={comp.id} className="group/item">
                  <div className="flex items-start justify-between gap-1">
                    <EditableText
                      className="font-outfit text-[12px] font-bold text-[#0F353B]"
                      value={comp.name}
                      onChange={(val) => updateArray('competencies', i, 'name', val)}
                    />
                    <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-slate-400" />
                  </div>
                  <EditableText
                    className="text-[11.5px] text-slate-600 leading-snug mt-0.5"
                    value={comp.description}
                    onChange={(val) => updateArray('competencies', i, 'description', val)}
                  />
                </div>
              ))}
            </div>
            <AddBtn
              text="Add Skill"
              className="text-slate-500"
              onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'New Skill:', description: 'Description' })}
            />
          </section>

          {/* Trade Skills Card */}
          {data.skills?.length > 0 && (
            <section data-cv-block className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
              <h3 className="font-outfit text-[11px] font-bold tracking-[0.18em] text-[#0F353B] uppercase mb-3 pb-2 border-b border-slate-200">
                Trade Skills
              </h3>
              <EditableSkillPills
                skills={data.skills}
                onUpdate={updateSkill}
                onRemove={removeSkill}
                onAdd={() => addSkill('New Skill')}
                pillClass="bg-white text-[#0F353B] border border-teal-200/80"
                addClass="text-slate-500"
              />
            </section>
          )}

          {/* Languages Card */}
          {data.languages?.length > 0 && (
            <section data-cv-block className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
              <h3 className="font-outfit text-[11px] font-bold tracking-[0.18em] text-[#0F353B] uppercase mb-3 pb-2 border-b border-slate-200">
                Languages (CEFR)
              </h3>
              <EditableLanguagesList
                languages={data.languages}
                onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                onRemove={(idx) => removeItem('languages', idx)}
                onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                nameClass="font-semibold text-[#0F353B]"
                levelClass="text-slate-600"
                addClass="text-slate-500"
              />
            </section>
          )}

          {/* Personal Details Card */}
          <section data-cv-block className="group/sec bg-[#F0FDFA]/70 border border-teal-100 rounded-xl p-4">
            <h3 className="font-outfit text-[11px] font-bold tracking-[0.18em] text-[#0F353B] uppercase mb-3.5 pb-2 border-b border-teal-200/70">
              Personal Details
            </h3>
            <div className="space-y-3 text-[11.5px]">
              {data.personalDetails.map((pd, i) => (
                <div key={pd.id} className="group/item flex items-start justify-between gap-2">
                  <div>
                    <EditableText
                      className="text-[9.5px] font-bold tracking-wider text-[#0D9488] uppercase"
                      value={pd.label}
                      onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                    />
                    <EditableText
                      className="text-slate-800 font-medium mt-0.5"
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
              className="text-teal-700"
              onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
            />
          </section>
        </aside>
      </div>
      </div>
    </A4Page>
  );
}
