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

export default function Template8Architect() {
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
      className="bg-white text-zinc-900 font-dm"
      accentColor="#B45309"
      headerInsetClass="left-0 right-0 px-10"
    >
      {/* THIN BRONZE ARCHITECTURAL TOP RULE */}
      <div className="h-1 bg-[#B45309] w-full" />

      <div className="px-10 py-7 flex flex-col gap-4.5">
        {/* GALLERY HEADER */}
        <header className="grid grid-cols-12 gap-6 items-end pb-6 border-b border-zinc-200">
          <div className="col-span-3">
            <PhotoUpload className="w-24 h-28 rounded-sm border border-zinc-200" />
          </div>
          <div className="col-span-9 flex flex-col justify-between">
            <div>
              <EditableText
                tagName="h1"
                className="font-grotesk text-[34px] font-bold tracking-[-0.02em] text-zinc-950 leading-none uppercase"
                value={data.personal.name}
                onChange={(val) => updatePersonal('name', val)}
              />
              <EditableText
                tagName="p"
                className="text-[14px] font-medium text-[#B45309] tracking-[0.14em] uppercase mt-2"
                value={data.personal.title}
                onChange={(val) => updatePersonal('title', val)}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px] text-zinc-600">
              {data.contact.map((c, i) => (
                <div key={c.id} className="group/item flex items-center gap-1.5">
                  <ContactIcon icon={c.icon} value={c.value} index={i} size={11} className="text-[#B45309] shrink-0" />
                  <EditableText
                    value={c.value.replace(/\n/g, ', ')}
                    onChange={(val) => updateArray('contact', i, 'value', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('contact', i)} className="text-zinc-400" />
                </div>
              ))}
              <button
                type="button"
                onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
                className="text-[10.5px] text-zinc-400 hover:text-zinc-900 print:hidden cursor-pointer"
              >
                + Add
              </button>
            </div>
          </div>
        </header>

        {/* BAND 1: SUMMARY */}
        <section data-cv-block className="grid grid-cols-12 gap-6 pb-4 border-b border-zinc-100">
          <div className="col-span-3 pt-0.5">
            <h3 className="font-grotesk text-[10.5px] font-bold tracking-[0.2em] text-[#B45309] uppercase">
              Summary
            </h3>
          </div>
          <div className="col-span-9">
            <EditableText
              className="text-[12.5px] text-zinc-700 leading-[1.72]"
              value={data.personal.summary}
              onChange={(val) => updatePersonal('summary', val)}
            />
          </div>
        </section>

        {/* BAND 2: EXPERIENCE */}
        <section className="grid grid-cols-12 gap-6 pb-5 border-b border-zinc-100">
          <div className="col-span-3 pt-0.5">
            <h3 className="font-grotesk text-[10.5px] font-bold tracking-[0.2em] text-[#B45309] uppercase">
              Experience
            </h3>
          </div>
          <div className="col-span-9 space-y-5">
            {data.experience.map((exp, i) => (
              <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
                <div className="flex items-baseline justify-between gap-2">
                  <EditableText
                    tagName="h4"
                    className="font-grotesk text-[15px] font-bold text-zinc-950"
                    value={exp.title}
                    onChange={(val) => updateArray('experience', i, 'title', val)}
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <EditableText
                      className="text-[11px] font-medium text-zinc-500"
                      value={exp.date}
                      onChange={(val) => updateArray('experience', i, 'date', val)}
                    />
                    <RemoveBtn onClick={() => removeItem('experience', i)} className="text-zinc-400" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mb-2.5 flex-wrap">
                  <EditableText
                    className="text-[12px] font-semibold text-zinc-500"
                    value={exp.company}
                    onChange={(val) => updateArray('experience', i, 'company', val)}
                  />
                  {exp.location && (
                    <>
                      <span className="text-zinc-300">·</span>
                      <EditableText
                        className="text-[11px] text-zinc-400"
                        value={exp.location}
                        onChange={(val) => updateArray('experience', i, 'location', val)}
                      />
                    </>
                  )}
                </div>
                <ul className="space-y-1.5 text-[12px] text-zinc-700 leading-[1.58]">
                  {exp.bullets.map((b, bIdx) => (
                    <li key={b.id} className="group/item flex items-start gap-2.5">
                      <span className="text-[#B45309] font-bold mt-0.5 shrink-0">·</span>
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
                  company: 'Practice / Studio',
                  date: '2024 – Present',
                  bullets: [{ id: `${Date.now()}-b`, text: 'Key project or achievement.' }],
                })
              }
            />
          </div>
        </section>

        {/* BAND 3: COMPETENCIES */}
        <section data-cv-block className="group/sec grid grid-cols-12 gap-6 pb-4 border-b border-zinc-100">
          <div className="col-span-3 pt-0.5">
            <h3 className="font-grotesk text-[10.5px] font-bold tracking-[0.2em] text-[#B45309] uppercase">
              Competencies
            </h3>
          </div>
          <div className="col-span-9">
            <div className="grid grid-cols-2 gap-x-6 gap-y-3.5">
              {data.competencies.map((comp, i) => (
                <div key={comp.id} className="group/item">
                  <div className="flex items-start justify-between gap-1">
                    <EditableText
                      className="font-grotesk text-[12px] font-bold text-zinc-900"
                      value={comp.name}
                      onChange={(val) => updateArray('competencies', i, 'name', val)}
                    />
                    <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-zinc-400" />
                  </div>
                  <EditableText
                    className="text-[11.5px] text-zinc-600 leading-snug mt-0.5"
                    value={comp.description}
                    onChange={(val) => updateArray('competencies', i, 'description', val)}
                  />
                </div>
              ))}
            </div>
            <AddBtn
              text="Add Competency"
              className="text-zinc-500"
              onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Skill:', description: 'Details' })}
            />
            {data.skills?.length > 0 && (
              <div className="mt-3 pt-3 border-t border-zinc-100">
                <EditableSkillPills
                  skills={data.skills}
                  onUpdate={updateSkill}
                  onRemove={removeSkill}
                  onAdd={() => addSkill('New Skill')}
                  pillClass="bg-amber-50/70 text-amber-950 border border-amber-200/70"
                  addClass="text-zinc-500"
                />
              </div>
            )}
          </div>
        </section>

        {/* BAND 4: EDUCATION */}
        <section data-cv-block className="group/sec grid grid-cols-12 gap-6 pb-4 border-b border-zinc-100">
          <div className="col-span-3 pt-0.5">
            <h3 className="font-grotesk text-[10.5px] font-bold tracking-[0.2em] text-[#B45309] uppercase">
              Education
            </h3>
          </div>
          <div className="col-span-9 space-y-4">
            {data.education.map((edu, i) => (
              <div key={edu.id} className="group/item print-avoid-break">
                <div className="flex items-baseline justify-between gap-2">
                  <EditableText
                    tagName="h4"
                    className="font-grotesk text-[14px] font-bold text-zinc-950"
                    value={edu.degree}
                    onChange={(val) => updateArray('education', i, 'degree', val)}
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <EditableText
                      className="text-[11px] text-zinc-500"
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
                  labelClass="font-semibold text-zinc-900"
                  valueClass="text-zinc-600"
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
          </div>
        </section>

        {/* BAND 4.5: LANGUAGES */}
        {data.languages?.length > 0 && (
          <section data-cv-block className="grid grid-cols-12 gap-6 pb-4 border-b border-zinc-100">
            <div className="col-span-3 pt-0.5">
              <h3 className="font-grotesk text-[10.5px] font-bold tracking-[0.2em] text-[#B45309] uppercase">
                Languages
              </h3>
            </div>
            <div className="col-span-9">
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

        {/* BAND 5: PERSONAL DETAILS */}
        <section data-cv-block className="group/sec grid grid-cols-12 gap-6">
          <div className="col-span-3 pt-0.5">
            <h3 className="font-grotesk text-[10.5px] font-bold tracking-[0.2em] text-[#B45309] uppercase">
              Personal
            </h3>
          </div>
          <div className="col-span-9">
            <div className="grid grid-cols-3 gap-4">
              {data.personalDetails.map((pd, i) => (
                <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                  <div>
                    <EditableText
                      className="text-[9.5px] font-semibold tracking-wider text-zinc-400 uppercase"
                      value={pd.label}
                      onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                    />
                    <EditableText
                      className="text-[11.5px] font-medium text-zinc-800 mt-0.5"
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
