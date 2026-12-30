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

export default function Template2Swiss() {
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
      className="bg-white text-zinc-900 font-sans"
      accentColor="#DC2626"
      headerInsetClass="left-0 right-0 px-10"
    >
      <div className="px-10 py-7 flex flex-col gap-4.5">
      {/* SWISS MASTHEAD */}
      <header className="border-b-2 border-zinc-950 pb-6">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1">
            <div className="font-mono-code text-[10px] tracking-[0.22em] text-[#DC2626] uppercase font-semibold mb-2">
              CURRICULUM VITAE
            </div>
            <EditableText
              tagName="h1"
              className="font-grotesk text-[40px] font-bold tracking-[-0.03em] text-zinc-950 leading-[1.02] uppercase"
              value={data.personal.name}
              onChange={(val) => updatePersonal('name', val)}
            />
            <EditableText
              tagName="h2"
              className="font-grotesk text-[16px] font-medium text-zinc-500 mt-2 tracking-wide"
              value={data.personal.title}
              onChange={(val) => updatePersonal('title', val)}
            />
          </div>
          <PhotoUpload className="w-24 h-24 rounded-sm border border-zinc-900/15 grayscale-[15%] hover:grayscale-0 transition-all" />
        </div>

        {/* Horizontal Contact Ribbon */}
        <div className="mt-5 pt-3.5 border-t border-zinc-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-zinc-700">
          {data.contact.map((c, i) => (
            <div key={c.id} className="group/item flex items-center gap-1.5">
              <ContactIcon icon={c.icon} value={c.value} index={i} size={12} className="text-[#DC2626] shrink-0" />
              <EditableText
                value={c.value.replace(/\n/g, ', ')}
                onChange={(val) => updateArray('contact', i, 'value', val)}
                className="font-medium"
              />
              <RemoveBtn onClick={() => removeItem('contact', i)} className="text-zinc-400" />
            </div>
          ))}
          <button
            type="button"
            onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
            className="text-[10.5px] font-mono-code text-zinc-400 hover:text-zinc-900 print:hidden cursor-pointer"
          >
            + contact
          </button>
        </div>
      </header>

      {/* 01 / PROFILE */}
      <section data-cv-block className="grid grid-cols-12 gap-5 border-b border-zinc-200 pb-4">
        <div className="col-span-3">
          <span className="font-mono-code text-[10.5px] font-semibold text-[#DC2626] block">01</span>
          <h3 className="font-grotesk text-[11px] font-bold tracking-[0.16em] text-zinc-950 uppercase mt-0.5">
            Profile
          </h3>
        </div>
        <div className="col-span-9">
          <EditableText
            className="text-[12.5px] text-zinc-700 leading-[1.7]"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </div>
      </section>

      {/* 02 / EXPERIENCE */}
      <section className="grid grid-cols-12 gap-5 border-b border-zinc-200 pb-5">
        <div className="col-span-3">
          <span className="font-mono-code text-[10.5px] font-semibold text-[#DC2626] block">02</span>
          <h3 className="font-grotesk text-[11px] font-bold tracking-[0.16em] text-zinc-950 uppercase mt-0.5">
            Experience
          </h3>
        </div>
        <div className="col-span-9 space-y-5">
          {data.experience.map((exp, i) => (
            <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
              <div className="flex items-baseline justify-between gap-3">
                <EditableText
                  tagName="h4"
                  className="font-grotesk text-[15px] font-bold text-zinc-950"
                  value={exp.title}
                  onChange={(val) => updateArray('experience', i, 'title', val)}
                />
                <div className="flex items-center gap-1 shrink-0">
                  <EditableText
                    className="font-mono-code text-[10.5px] text-zinc-500"
                    value={exp.date}
                    onChange={(val) => updateArray('experience', i, 'date', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('experience', i)} className="text-zinc-400" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5 mb-2.5 flex-wrap">
                <EditableText
                  className="text-[12px] font-semibold text-[#DC2626]"
                  value={exp.company}
                  onChange={(val) => updateArray('experience', i, 'company', val)}
                />
                {exp.location && (
                  <>
                    <span className="text-zinc-300">·</span>
                    <EditableText
                      className="text-[11px] text-zinc-500"
                      value={exp.location}
                      onChange={(val) => updateArray('experience', i, 'location', val)}
                    />
                  </>
                )}
              </div>
              <ul className="space-y-1.5 text-[12px] text-zinc-700 leading-[1.55]">
                {exp.bullets.map((b, bIdx) => (
                  <li key={b.id} className="group/item flex items-start gap-2.5">
                    <span className="font-mono-code text-[10px] text-zinc-400 mt-0.5 shrink-0">—</span>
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
          <AddBtn
            text="Add Experience"
            className="text-zinc-500"
            onClick={() =>
              addItem('experience', {
                id: Date.now().toString(),
                title: 'New Role',
                company: 'Company',
                date: '2024 – Present',
                bullets: [{ id: `${Date.now()}-b`, text: 'Key impact statement.' }],
              })
            }
          />
        </div>
      </section>

      {/* 03 / COMPETENCIES */}
      <section data-cv-block className="group/sec grid grid-cols-12 gap-5 border-b border-zinc-200 pb-4">
        <div className="col-span-3">
          <span className="font-mono-code text-[10.5px] font-semibold text-[#DC2626] block">03</span>
          <h3 className="font-grotesk text-[11px] font-bold tracking-[0.16em] text-zinc-950 uppercase mt-0.5">
            Competencies
          </h3>
        </div>
        <div className="col-span-9">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3.5">
            {data.competencies.map((comp, i) => (
              <div key={comp.id} className="group/item border-t border-zinc-200 pt-2">
                <div className="flex items-start justify-between gap-1">
                  <EditableText
                    tagName="h4"
                    className="font-grotesk text-[12px] font-bold text-zinc-950"
                    value={comp.name}
                    onChange={(val) => updateArray('competencies', i, 'name', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-zinc-400" />
                </div>
                <EditableText
                  className="text-[11.5px] text-zinc-600 mt-0.5 leading-snug"
                  value={comp.description}
                  onChange={(val) => updateArray('competencies', i, 'description', val)}
                />
              </div>
            ))}
          </div>
          <AddBtn
            text="Add Competency"
            className="text-zinc-500"
            onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Skill Area', description: 'Short description' })}
          />
          {data.skills?.length > 0 && (
            <div className="mt-4 pt-3 border-t border-zinc-200">
              <EditableSkillPills
                skills={data.skills}
                onUpdate={updateSkill}
                onRemove={removeSkill}
                onAdd={() => addSkill('New Skill')}
                pillClass="bg-zinc-100 text-zinc-800 border border-zinc-200 font-mono-code text-[10px]"
                addClass="text-zinc-500"
              />
            </div>
          )}
        </div>
      </section>

      {/* 04 & 05 / EDUCATION + PERSONAL */}
      <section className="grid grid-cols-12 gap-5">
        <div className="col-span-3">
          <span className="font-mono-code text-[10.5px] font-semibold text-[#DC2626] block">04</span>
          <h3 className="font-grotesk text-[11px] font-bold tracking-[0.16em] text-zinc-950 uppercase mt-0.5">
            Education &<br />Details
          </h3>
        </div>
        <div className="col-span-9 space-y-5">
          {data.education.map((edu, i) => (
            <div key={edu.id} data-cv-block className="group/item print-avoid-break">
              <div className="flex items-baseline justify-between gap-2">
                <EditableText
                  tagName="h4"
                  className="font-grotesk text-[13.5px] font-bold text-zinc-950"
                  value={edu.degree}
                  onChange={(val) => updateArray('education', i, 'degree', val)}
                />
                <div className="flex items-center gap-1 shrink-0">
                  <EditableText
                    className="font-mono-code text-[10.5px] text-zinc-500"
                    value={edu.session}
                    onChange={(val) => updateArray('education', i, 'session', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('education', i)} className="text-zinc-400" />
                </div>
              </div>
              <EditableText
                className="text-[12px] text-zinc-600 mt-0.5"
                value={edu.school}
                onChange={(val) => updateArray('education', i, 'school', val)}
              />
              <EditableEduDetails
                details={edu.details}
                eduIndex={i}
                updateEducationDetail={updateEducationDetail}
                variant="grid"
                labelClass="font-mono-code text-[10px] font-semibold text-zinc-900"
                valueClass="text-zinc-600 text-[11px]"
              />
            </div>
          ))}
          <AddBtn
            text="Add Education"
            className="text-zinc-500"
            onClick={() =>
              addItem('education', { id: Date.now().toString(), degree: 'Degree', school: 'School', session: 'Session', details: [] })
            }
          />

          {/* Languages (CEFR) */}
          {data.languages?.length > 0 && (
            <div data-cv-block className="pt-3 border-t border-zinc-200">
              <EditableLanguagesList
                languages={data.languages}
                onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                onRemove={(idx) => removeItem('languages', idx)}
                onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                nameClass="font-grotesk font-bold text-zinc-900"
                levelClass="font-mono-code text-[10.5px] text-zinc-600"
                addClass="text-zinc-500"
              />
            </div>
          )}

          {/* Personal Details strip */}
          <div data-cv-block className="group/sec pt-3 border-t border-zinc-200 grid grid-cols-3 gap-3">
            {data.personalDetails.map((pd, i) => (
              <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                <div>
                  <EditableText
                    className="font-mono-code text-[9.5px] uppercase tracking-wider text-zinc-400"
                    value={pd.label}
                    onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                  />
                  <EditableText
                    className="text-[11.5px] font-semibold text-zinc-800 mt-0.5"
                    value={pd.value}
                    onChange={(val) => updateArray('personalDetails', i, 'value', val)}
                  />
                </div>
                <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-zinc-400" />
              </div>
            ))}
          </div>
          <AddBtn
            text="Add Personal Detail"
            className="text-zinc-500"
            onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
          />
        </div>
      </section>
      </div>
    </A4Page>
  );
}
