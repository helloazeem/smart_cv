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

export default function Template9Carbon() {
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
      className="bg-white text-zinc-800 font-sans"
      accentColor="#0284C7"
      headerInsetClass="left-0 right-0 px-9"
    >
      {/* ASYMMETRIC SPLIT HEADER: DARK CARBON LEFT + CRISP WHITE RIGHT */}
      <header className="grid grid-cols-12 border-b border-zinc-200">
        <div className="col-span-7 bg-[#18181B] text-white px-9 py-8 flex flex-col justify-center relative">
          <div className="w-10 h-1 bg-[#0284C7] mb-3.5" />
          <EditableText
            tagName="h1"
            className="font-outfit text-[33px] font-extrabold tracking-tight leading-none uppercase text-white"
            value={data.personal.name}
            onChange={(val) => updatePersonal('name', val)}
          />
          <EditableText
            tagName="p"
            className="font-outfit text-[14px] font-medium text-sky-400 tracking-[0.14em] uppercase mt-2.5"
            value={data.personal.title}
            onChange={(val) => updatePersonal('title', val)}
          />
        </div>

        <div className="col-span-5 bg-[#F8FAFC] px-7 py-6 flex items-center gap-4">
          <PhotoUpload className="w-20 h-20 rounded-xl ring-2 ring-[#0284C7]/30 shrink-0" />
          <div className="space-y-1.5 text-[11px] text-zinc-700 flex-1 min-w-0">
            {data.contact.map((c, i) => (
              <div key={c.id} className="group/item flex items-start gap-2 leading-snug">
                <ContactIcon icon={c.icon} value={c.value} index={i} size={11} className="text-[#0284C7] mt-0.5 shrink-0" />
                <EditableText
                  value={c.value}
                  onChange={(val) => updateArray('contact', i, 'value', val)}
                  className="flex-1 whitespace-pre-wrap break-words font-medium"
                />
                <RemoveBtn onClick={() => removeItem('contact', i)} className="text-zinc-400" />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
              className="text-[10px] text-[#0284C7] hover:underline print:hidden cursor-pointer"
            >
              + Add contact
            </button>
          </div>
        </div>
      </header>

      {/* MAIN BODY */}
      <div className="px-9 py-6 flex flex-col gap-5">
        {/* Summary */}
        <section>
          <h3 className="font-outfit text-[11.5px] font-bold tracking-[0.18em] text-zinc-900 uppercase border-l-4 border-[#0284C7] pl-3 mb-2.5">
            Profile Summary
          </h3>
          <EditableText
            className="text-[12.5px] text-zinc-600 leading-[1.7] pl-4"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </section>

        {/* 2-COLUMN STRUCTURED BODY */}
        <div className="grid grid-cols-12 gap-7">
          {/* LEFT: Experience & Education (8 cols) */}
          <div data-cv-column className="col-span-8 space-y-5">
            <section>
              <h3 className="font-outfit text-[11.5px] font-bold tracking-[0.18em] text-zinc-900 uppercase border-l-4 border-[#0284C7] pl-3 mb-4">
                Work Experience
              </h3>
              <div className="space-y-5 pl-4">
                {data.experience.map((exp, i) => (
                  <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <EditableText
                          tagName="h4"
                          className="font-outfit text-[15px] font-bold text-zinc-950"
                          value={exp.title}
                          onChange={(val) => updateArray('experience', i, 'title', val)}
                        />
                        <EditableText
                          className="text-[12.5px] font-semibold text-[#0284C7]"
                          value={exp.company}
                          onChange={(val) => updateArray('experience', i, 'company', val)}
                        />
                        {exp.location && (
                          <EditableText
                            className="text-[11px] text-zinc-400"
                            value={exp.location}
                            onChange={(val) => updateArray('experience', i, 'location', val)}
                          />
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <EditableText
                          className="text-[10.5px] font-bold text-white bg-[#18181B] px-2.5 py-0.5 rounded"
                          value={exp.date}
                          onChange={(val) => updateArray('experience', i, 'date', val)}
                        />
                        <RemoveBtn onClick={() => removeItem('experience', i)} className="text-zinc-400" />
                      </div>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-[12px] text-zinc-600 leading-[1.55]">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={b.id} className="group/item flex items-start gap-2">
                          <span className="text-[#0284C7] font-bold mt-0.5 shrink-0">›</span>
                          <EditableText
                            className="flex-1"
                            value={b.text}
                            onChange={(val) => updateBullet(i, bIdx, val)}
                          />
                          <RemoveBtn onClick={() => removeBullet(i, bIdx)} className="text-zinc-400" />
                        </li>
                      ))}
                    </ul>
                    <AddBtn text="Add Bullet" className="text-zinc-500" onClick={() => addBullet(i)} />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Add Experience"
                className="text-zinc-500"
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

            <section>
              <h3 className="font-outfit text-[11.5px] font-bold tracking-[0.18em] text-zinc-900 uppercase border-l-4 border-[#0284C7] pl-3 mb-4">
                Education
              </h3>
              <div className="space-y-4 pl-4">
                {data.education.map((edu, i) => (
                  <div key={edu.id} data-cv-block className="group/item print-avoid-break bg-[#F0F9FF]/60 border border-sky-100 rounded-lg p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <EditableText
                          tagName="h4"
                          className="font-outfit text-[14px] font-bold text-zinc-950"
                          value={edu.degree}
                          onChange={(val) => updateArray('education', i, 'degree', val)}
                        />
                        <EditableText
                          className="text-[12px] text-zinc-600 mt-0.5"
                          value={edu.school}
                          onChange={(val) => updateArray('education', i, 'school', val)}
                        />
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <EditableText
                          className="text-[10.5px] font-semibold text-[#0284C7]"
                          value={edu.session}
                          onChange={(val) => updateArray('education', i, 'session', val)}
                        />
                        <RemoveBtn onClick={() => removeItem('education', i)} className="text-zinc-400" />
                      </div>
                    </div>
                    <EditableEduDetails
                      details={edu.details}
                      eduIndex={i}
                      updateEducationDetail={updateEducationDetail}
                      variant="grid"
                      labelClass="font-semibold text-zinc-900"
                      valueClass="text-zinc-600"
                    />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Add Education"
                className="text-zinc-500"
                onClick={() =>
                  addItem('education', { id: Date.now().toString(), degree: 'Degree', school: 'School', session: 'Session', details: [] })
                }
              />
            </section>
          </div>

          {/* RIGHT: Competencies & Personal (4 cols) */}
          <aside data-cv-column className="col-span-4 space-y-4">
            <section data-cv-block className="group/sec">
              <h3 className="font-outfit text-[11.5px] font-bold tracking-[0.18em] text-zinc-900 uppercase border-l-4 border-[#0284C7] pl-3 mb-3.5">
                Competencies
              </h3>
              <div className="space-y-2.5">
                {data.competencies.map((comp, i) => (
                  <div key={comp.id} className="group/item border border-zinc-200 rounded-lg p-3">
                    <div className="flex items-start justify-between gap-1">
                      <EditableText
                        className="font-outfit text-[12px] font-bold text-zinc-900"
                        value={comp.name}
                        onChange={(val) => updateArray('competencies', i, 'name', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-zinc-400" />
                    </div>
                    <EditableText
                      className="text-[11px] text-zinc-600 mt-0.5 leading-snug"
                      value={comp.description}
                      onChange={(val) => updateArray('competencies', i, 'description', val)}
                    />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Add Skill"
                className="text-zinc-500"
                onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Skill:', description: 'Details' })}
              />
            </section>

            {data.skills?.length > 0 && (
              <section data-cv-block>
                <h3 className="font-outfit text-[11.5px] font-bold tracking-[0.18em] text-zinc-900 uppercase border-l-4 border-[#0284C7] pl-3 mb-3">
                  Trade Skills
                </h3>
                <EditableSkillPills
                  skills={data.skills}
                  onUpdate={updateSkill}
                  onRemove={removeSkill}
                  onAdd={() => addSkill('New Skill')}
                  pillClass="bg-[#F0F9FF] text-sky-900 border border-sky-200"
                  addClass="text-zinc-500"
                />
              </section>
            )}

            {data.languages?.length > 0 && (
              <section data-cv-block>
                <h3 className="font-outfit text-[11.5px] font-bold tracking-[0.18em] text-zinc-900 uppercase border-l-4 border-[#0284C7] pl-3 mb-3">
                  Languages
                </h3>
                <div className="pl-3">
                  <EditableLanguagesList
                    languages={data.languages}
                    onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                    onRemove={(idx) => removeItem('languages', idx)}
                    onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                    nameClass="font-semibold text-zinc-900"
                    levelClass="text-zinc-500"
                    addClass="text-zinc-500"
                  />
                </div>
              </section>
            )}

            <section data-cv-block className="group/sec">
              <h3 className="font-outfit text-[11.5px] font-bold tracking-[0.18em] text-zinc-900 uppercase border-l-4 border-[#0284C7] pl-3 mb-3">
                Personal Details
              </h3>
              <div className="space-y-2.5 pl-3 text-[11.5px]">
                {data.personalDetails.map((pd, i) => (
                  <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                    <div>
                      <EditableText
                        className="text-[9.5px] font-bold tracking-wider text-zinc-400 uppercase"
                        value={pd.label}
                        onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                      />
                      <EditableText
                        className="text-zinc-800 font-semibold"
                        value={pd.value}
                        onChange={(val) => updateArray('personalDetails', i, 'value', val)}
                      />
                    </div>
                    <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-zinc-400" />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Add Detail"
                className="text-zinc-500"
                onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
              />
            </section>
          </aside>
        </div>
      </div>
    </A4Page>
  );
}
