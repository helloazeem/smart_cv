import { useCV, EditableText } from '../context/CVContext';
import {
  A4Page,
  PassportPhoto,
  ContactIcon,
  AddBtn,
  RemoveBtn,
  EditableEduDetails,
  EditableSkillPills,
  EditableLanguagesList,
} from './shared';

const SectionRule = ({ title }) => (
  <div className="flex items-center gap-4 mb-3.5">
    <div className="h-px bg-stone-300 flex-1" />
    <h3 className="font-playfair text-[12px] font-semibold tracking-[0.22em] text-[#881337] uppercase shrink-0">
      {title}
    </h3>
    <div className="h-px bg-stone-300 flex-1" />
  </div>
);

export default function Template5Atelier() {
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
      className="bg-white text-stone-800 font-dm"
      accentColor="#7F1D1D"
      headerInsetClass="left-0 right-0 px-10"
    >
      <div className="px-10 py-7 flex flex-col gap-4.5">
      {/* EDITORIAL PRESTIGE MASTHEAD WITH 35×45mm PHOTO */}
      <header className="flex items-center justify-between gap-6 pb-5 border-b border-stone-300">
        <div className="flex-1">
          <EditableText
            tagName="h1"
            className="font-playfair text-[32px] font-bold tracking-[0.03em] text-stone-900 leading-tight uppercase"
            value={data.personal.name}
            onChange={(val) => updatePersonal('name', val)}
          />
          <EditableText
            tagName="p"
            className="font-playfair italic text-[14.5px] text-[#7F1D1D] mt-1"
            value={data.personal.title}
            onChange={(val) => updatePersonal('title', val)}
          />
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-stone-600">
            {data.contact.map((c, i) => (
              <div key={c.id} className="group/item flex items-center gap-1.5">
                <ContactIcon icon={c.icon} value={c.value} index={i} size={11} className="text-[#7F1D1D] shrink-0" />
                <EditableText
                  value={c.value.replace(/\n/g, ', ')}
                  onChange={(val) => updateArray('contact', i, 'value', val)}
                />
                <RemoveBtn onClick={() => removeItem('contact', i)} className="text-stone-400" />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
              className="text-[10.5px] text-stone-400 hover:text-stone-800 print:hidden cursor-pointer"
            >
              + Add
            </button>
          </div>
        </div>
        <PassportPhoto />
      </header>

      {/* PROFILE */}
      <section>
        <SectionRule title="Executive Summary" />
        <EditableText
          className="text-[12.5px] text-stone-700 leading-[1.75] text-center max-w-[92%] mx-auto"
          value={data.personal.summary}
          onChange={(val) => updatePersonal('summary', val)}
        />
      </section>

      {/* EXPERIENCE */}
      <section>
        <SectionRule title="Professional Experience" />
        <div className="space-y-5">
          {data.experience.map((exp, i) => (
            <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <EditableText
                    tagName="h4"
                    className="font-playfair text-[15.5px] font-bold text-stone-900"
                    value={exp.title}
                    onChange={(val) => updateArray('experience', i, 'title', val)}
                  />
                  <span className="text-stone-400">·</span>
                  <EditableText
                    className="text-[12.5px] font-medium italic text-[#881337]"
                    value={exp.company}
                    onChange={(val) => updateArray('experience', i, 'company', val)}
                  />
                  {exp.location && (
                    <EditableText
                      className="text-[11px] text-stone-500"
                      value={`(${exp.location})`}
                      onChange={(val) => updateArray('experience', i, 'location', val.replace(/^\(|\)$/g, ''))}
                    />
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <EditableText
                    className="text-[11px] font-medium text-stone-500 tracking-wide"
                    value={exp.date}
                    onChange={(val) => updateArray('experience', i, 'date', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('experience', i)} className="text-stone-400" />
                </div>
              </div>
              <ul className="mt-2 space-y-1.5 text-[12px] text-stone-700 leading-[1.6] pl-1">
                {exp.bullets.map((b, bIdx) => (
                  <li key={b.id} className="group/item flex items-start gap-2.5">
                    <span className="text-[#881337] text-[10px] mt-1 shrink-0">◆</span>
                    <EditableText
                      className="flex-1"
                      value={b.text}
                      onChange={(val) => updateBullet(i, bIdx, val)}
                    />
                    <RemoveBtn onClick={() => removeBullet(i, bIdx)} className="text-stone-400" />
                  </li>
                ))}
              </ul>
              <AddBtn text="Add Bullet" className="text-stone-500" onClick={() => addBullet(i)} />
            </div>
          ))}
        </div>
        <AddBtn
          text="Add Experience"
          className="text-stone-500"
          onClick={() =>
            addItem('experience', {
              id: Date.now().toString(),
              title: 'New Role',
              company: 'Organization',
              date: '2024 – Present',
              bullets: [{ id: `${Date.now()}-b`, text: 'Key accomplishment.' }],
            })
          }
        />
      </section>

      {/* EDUCATION */}
      <section>
        <SectionRule title="Education" />
        <div className="space-y-4">
          {data.education.map((edu, i) => (
            <div key={edu.id} data-cv-block className="group/item print-avoid-break">
              <div className="flex items-baseline justify-between gap-2">
                <EditableText
                  tagName="h4"
                  className="font-playfair text-[14.5px] font-bold text-stone-900"
                  value={edu.degree}
                  onChange={(val) => updateArray('education', i, 'degree', val)}
                />
                <div className="flex items-center gap-1 shrink-0">
                  <EditableText
                    className="text-[11px] text-stone-500"
                    value={edu.session}
                    onChange={(val) => updateArray('education', i, 'session', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('education', i)} className="text-stone-400" />
                </div>
              </div>
              <EditableText
                className="text-[12.5px] italic text-stone-600 mt-0.5"
                value={edu.school}
                onChange={(val) => updateArray('education', i, 'school', val)}
              />
              <EditableEduDetails
                details={edu.details}
                eduIndex={i}
                updateEducationDetail={updateEducationDetail}
                variant="grid"
                labelClass="font-semibold text-stone-900"
                valueClass="text-stone-600"
              />
            </div>
          ))}
        </div>
        <AddBtn
          text="Add Education"
          className="text-stone-500"
          onClick={() =>
            addItem('education', { id: Date.now().toString(), degree: 'Degree', school: 'Institution', session: 'Session', details: [] })
          }
        />
      </section>

      {/* BOTTOM 2-COLUMN BASE: COMPETENCIES & PERSONAL DETAILS */}
      <div data-cv-block className="grid grid-cols-12 gap-7 pt-2 border-t border-stone-200">
        <section className="col-span-8">
          <h3 className="font-playfair text-[11.5px] font-semibold tracking-[0.2em] text-[#881337] uppercase mb-3">
            Core Competencies
          </h3>
          <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 text-[11.5px]">
            {data.competencies.map((comp, i) => (
              <div key={comp.id} className="group/item">
                <div className="flex items-start justify-between gap-1">
                  <EditableText
                    className="font-bold text-stone-900"
                    value={comp.name}
                    onChange={(val) => updateArray('competencies', i, 'name', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-stone-400" />
                </div>
                <EditableText
                  className="text-stone-600 leading-snug"
                  value={comp.description}
                  onChange={(val) => updateArray('competencies', i, 'description', val)}
                />
              </div>
            ))}
          </div>
          <AddBtn
            text="Add Competency"
            className="text-stone-500"
            onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Skill:', description: 'Description' })}
          />
          {data.skills?.length > 0 && (
            <div className="mt-3 pt-3 border-t border-stone-200">
              <EditableSkillPills
                skills={data.skills}
                onUpdate={updateSkill}
                onRemove={removeSkill}
                onAdd={() => addSkill('New Skill')}
                pillClass="bg-stone-100 text-stone-800 border border-stone-200"
                addClass="text-stone-500"
              />
            </div>
          )}
        </section>

        <section className="col-span-4 border-l border-stone-200 pl-6">
          <h3 className="font-playfair text-[11.5px] font-semibold tracking-[0.2em] text-[#881337] uppercase mb-3">
            Personal Details
          </h3>
          <div className="space-y-2.5 text-[11.5px]">
            {data.personalDetails.map((pd, i) => (
              <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                <div>
                  <EditableText
                    className="text-[9.5px] font-semibold tracking-wider text-stone-400 uppercase"
                    value={pd.label}
                    onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                  />
                  <EditableText
                    className="text-stone-800 font-medium"
                    value={pd.value}
                    onChange={(val) => updateArray('personalDetails', i, 'value', val)}
                  />
                </div>
                <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-stone-400" />
              </div>
            ))}
          </div>
          <AddBtn
            text="Add Detail"
            className="text-stone-500"
            onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
          />
          {data.languages?.length > 0 && (
            <div className="mt-4 pt-3 border-t border-stone-200">
              <h4 className="font-playfair text-[10.5px] font-semibold tracking-[0.18em] text-[#881337] uppercase mb-2">
                Languages
              </h4>
              <EditableLanguagesList
                languages={data.languages}
                onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                onRemove={(idx) => removeItem('languages', idx)}
                onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                nameClass="font-semibold text-stone-900"
                levelClass="text-stone-600"
                addClass="text-stone-500"
              />
            </div>
          )}
        </section>
      </div>
      </div>
    </A4Page>
  );
}
