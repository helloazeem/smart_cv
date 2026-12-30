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

const MonoHeading = ({ children }) => (
  <h3 className="text-[10.5px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-black pb-1 mb-2.5">
    {children}
  </h3>
);

export default function Template11GenevaMono() {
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
      className="bg-white text-neutral-900 font-sans"
      accentColor="#000000"
      headerInsetClass="left-0 right-0 px-10"
    >
      <div className="px-10 py-8 flex flex-col gap-5">
        {/* DOUBLE-RULE EMBASSY B&W MASTHEAD */}
        <header className="border-t-2 border-b-2 border-black py-4 flex items-center justify-between gap-6">
          <div className="flex-1 min-w-0">
            <EditableText
              tagName="h1"
              className="font-jakarta text-[30px] font-extrabold tracking-tight text-black leading-none uppercase"
              value={data.personal.name}
              onChange={(val) => updatePersonal('name', val)}
            />
            <EditableText
              tagName="p"
              className="text-[12px] font-semibold text-neutral-700 tracking-[0.08em] uppercase mt-1.5"
              value={data.personal.title}
              onChange={(val) => updatePersonal('title', val)}
            />
            <div className="mt-3 space-y-1 text-[10.8px] text-neutral-800">
              {data.contact.map((c, i) => (
                <div key={c.id} className="group/item flex items-center gap-2">
                  <ContactIcon icon={c.icon} value={c.value} index={i} size={11} className="text-black shrink-0" />
                  <EditableText
                    value={c.value.replace(/\n/g, ', ')}
                    onChange={(val) => updateArray('contact', i, 'value', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('contact', i)} className="text-neutral-400" />
                </div>
              ))}
            </div>
          </div>
          <PassportPhoto className="border-black/40" />
        </header>

        {/* SUMMARY */}
        <section data-cv-block>
          <MonoHeading>Professional Summary</MonoHeading>
          <EditableText
            className="text-[11.5px] text-neutral-800 leading-[1.58] text-justify"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </section>

        {/* 64 / 36 BODY */}
        <div className="grid grid-cols-12 gap-7">
          <main data-cv-column className="col-span-8 flex flex-col gap-5">
            <section className="group/sec">
              <MonoHeading>Work Experience</MonoHeading>
              <div className="space-y-4">
                {data.experience.map((exp, i) => (
                  <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <EditableText
                        tagName="h4"
                        className="text-[13px] font-bold text-black"
                        value={exp.title}
                        onChange={(val) => updateArray('experience', i, 'title', val)}
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <EditableText
                          className="text-[10.5px] font-semibold text-neutral-700"
                          value={exp.date}
                          onChange={(val) => updateArray('experience', i, 'date', val)}
                        />
                        <RemoveBtn onClick={() => removeItem('experience', i)} className="text-neutral-400" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2 text-[11.5px] text-neutral-700 mb-1.5 flex-wrap">
                      <EditableText
                        className="font-semibold text-black"
                        value={exp.company}
                        onChange={(val) => updateArray('experience', i, 'company', val)}
                      />
                      {exp.location && (
                        <>
                          <span>·</span>
                          <EditableText
                            className="text-neutral-600"
                            value={exp.location}
                            onChange={(val) => updateArray('experience', i, 'location', val)}
                          />
                        </>
                      )}
                    </div>
                    <ul className="space-y-1 text-[11.2px] text-neutral-800 leading-[1.5]">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={b.id} className="group/item flex items-start gap-2">
                          <span className="text-black text-[9px] mt-1 shrink-0">■</span>
                          <EditableText
                            className="flex-1"
                            value={b.text}
                            onChange={(val) => updateBullet(i, bIdx, val)}
                          />
                          <RemoveBtn onClick={() => removeBullet(i, bIdx)} className="text-neutral-400" />
                        </li>
                      ))}
                    </ul>
                    <AddBtn text="Bullet" onClick={() => addBullet(i)} />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Experience"
                onClick={() =>
                  addItem('experience', {
                    id: Date.now().toString(),
                    title: 'Role Title',
                    company: 'Company',
                    location: 'Dhaka, Bangladesh',
                    date: '2024 – Present',
                    bullets: [{ id: `${Date.now()}-b`, text: 'Key responsibility.' }],
                  })
                }
              />
            </section>

            <section data-cv-block className="group/sec">
              <MonoHeading>Key Competencies</MonoHeading>
              <ul className="space-y-1.5 text-[11.2px] text-neutral-800 leading-[1.5]">
                {data.competencies.map((comp, i) => (
                  <li key={comp.id} className="group/item flex items-start gap-2">
                    <span className="text-black text-[9px] mt-1 shrink-0">■</span>
                    <div className="flex-1">
                      <EditableText
                        tagName="span"
                        className="font-bold text-black mr-1"
                        value={comp.name}
                        onChange={(val) => updateArray('competencies', i, 'name', val)}
                      />
                      <EditableText
                        tagName="span"
                        value={comp.description}
                        onChange={(val) => updateArray('competencies', i, 'description', val)}
                      />
                    </div>
                    <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-neutral-400" />
                  </li>
                ))}
              </ul>
              <AddBtn
                text="Competency"
                onClick={() =>
                  addItem('competencies', { id: Date.now().toString(), name: 'Competency:', description: 'Details' })
                }
              />
            </section>
          </main>

          <aside data-cv-column className="col-span-4 flex flex-col gap-5">
            {data.skills?.length > 0 && (
              <section data-cv-block>
                <MonoHeading>Skills</MonoHeading>
                <EditableSkillPills
                  skills={data.skills}
                  onUpdate={updateSkill}
                  onRemove={removeSkill}
                  onAdd={() => addSkill('New Skill')}
                  pillClass="bg-white text-black border border-neutral-400"
                />
              </section>
            )}

            <section data-cv-block className="group/sec">
              <MonoHeading>Education</MonoHeading>
              <div className="space-y-3">
                {data.education.map((edu, i) => (
                  <div key={edu.id} className="group/item print-avoid-break">
                    <div className="flex items-start justify-between gap-1">
                      <EditableText
                        tagName="h4"
                        className="text-[11.5px] font-bold text-black"
                        value={edu.degree}
                        onChange={(val) => updateArray('education', i, 'degree', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('education', i)} className="text-neutral-400" />
                    </div>
                    <EditableText
                      className="text-[11px] font-medium text-neutral-800 mt-0.5"
                      value={edu.school}
                      onChange={(val) => updateArray('education', i, 'school', val)}
                    />
                    <EditableText
                      className="text-[10.5px] text-neutral-600 mt-0.5"
                      value={edu.session}
                      onChange={(val) => updateArray('education', i, 'session', val)}
                    />
                    <EditableEduDetails
                      details={edu.details}
                      eduIndex={i}
                      updateEducationDetail={updateEducationDetail}
                      variant="grid"
                      labelClass="font-bold text-black"
                      valueClass="text-neutral-700"
                    />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Education"
                onClick={() =>
                  addItem('education', { id: Date.now().toString(), degree: 'Degree', school: 'School', session: 'Year', details: [] })
                }
              />
            </section>

            {data.languages?.length > 0 && (
              <section data-cv-block>
                <MonoHeading>Languages (CEFR)</MonoHeading>
                <EditableLanguagesList
                  languages={data.languages}
                  onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                  onRemove={(idx) => removeItem('languages', idx)}
                  onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                  nameClass="font-bold text-black"
                  levelClass="text-neutral-700"
                />
              </section>
            )}

            <section data-cv-block className="group/sec">
              <MonoHeading>Travel &amp; Legal</MonoHeading>
              <div className="space-y-1 text-[10.5px] leading-snug">
                {data.personalDetails.map((pd, i) => (
                  <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                    <div className="flex-1">
                      <EditableText
                        tagName="span"
                        className="font-bold text-black mr-1"
                        value={`${pd.label}:`}
                        onChange={(val) => updateArray('personalDetails', i, 'label', val.replace(/:$/, ''))}
                      />
                      <EditableText
                        tagName="span"
                        className="text-neutral-800"
                        value={pd.value}
                        onChange={(val) => updateArray('personalDetails', i, 'value', val)}
                      />
                    </div>
                    <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-neutral-400" />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Detail"
                onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
              />
            </section>
          </aside>
        </div>
      </div>
    </A4Page>
  );
}
