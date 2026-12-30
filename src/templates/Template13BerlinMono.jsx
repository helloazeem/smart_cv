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

export default function Template13BerlinMono() {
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
      className="bg-white text-neutral-900 font-jakarta"
      accentColor="#09090B"
      headerInsetClass="left-0 right-0 px-7"
    >
      <div className="p-7 flex flex-col gap-3.5">
        {/* OUTLINED MONOCHROME HEADER BOX */}
        <header className="border border-neutral-900 p-5 flex items-start justify-between gap-5">
          <div className="flex-1 min-w-0">
            <EditableText
              tagName="h1"
              className="text-[28px] font-extrabold text-black tracking-tight leading-none uppercase"
              value={data.personal.name}
              onChange={(val) => updatePersonal('name', val)}
            />
            <EditableText
              tagName="p"
              className="text-[11.5px] font-bold text-neutral-700 tracking-[0.1em] uppercase mt-1.5"
              value={data.personal.title}
              onChange={(val) => updatePersonal('title', val)}
            />
            <div className="mt-3 pt-2.5 border-t border-neutral-300 flex flex-wrap gap-x-4 gap-y-1 text-[10.5px] text-neutral-800">
              {data.contact.map((c, i) => (
                <div key={c.id} className="group/item flex items-center gap-1.5">
                  <ContactIcon icon={c.icon} value={c.value} index={i} size={11} className="text-black shrink-0" />
                  <EditableText
                    value={c.value.replace(/\n/g, ', ')}
                    onChange={(val) => updateArray('contact', i, 'value', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('contact', i)} className="text-neutral-400" />
                </div>
              ))}
            </div>
            <div className="mt-2.5 pt-2.5 border-t border-neutral-200">
              <EditableText
                className="text-[11px] text-neutral-700 leading-[1.55]"
                value={data.personal.summary}
                onChange={(val) => updatePersonal('summary', val)}
              />
            </div>
          </div>
          <PassportPhoto className="border-neutral-900" />
        </header>

        {/* OUTLINED 2-COLUMN MODULAR GRID */}
        <div className="grid grid-cols-12 gap-3.5">
          <div data-cv-column className="col-span-8 flex flex-col gap-3.5">
            {/* Experience Box */}
            <section className="group/sec border border-neutral-300 p-4">
              <h3 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1.5 mb-3">
                Work Experience
              </h3>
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
                          className="text-[10px] font-bold text-black border border-neutral-400 px-2 py-0.5"
                          value={exp.date}
                          onChange={(val) => updateArray('experience', i, 'date', val)}
                        />
                        <RemoveBtn onClick={() => removeItem('experience', i)} className="text-neutral-400" />
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2 text-[11px] text-neutral-700 mb-1.5">
                      <EditableText
                        className="font-semibold text-black"
                        value={exp.company}
                        onChange={(val) => updateArray('experience', i, 'company', val)}
                      />
                      {exp.location && (
                        <>
                          <span>·</span>
                          <EditableText
                            value={exp.location}
                            onChange={(val) => updateArray('experience', i, 'location', val)}
                          />
                        </>
                      )}
                    </div>
                    <ul className="space-y-1 text-[11px] text-neutral-800 leading-[1.48]">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={b.id} className="group/item flex items-start gap-2">
                          <span className="text-black mt-0.5 shrink-0">—</span>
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

            {/* Education Box */}
            <section data-cv-block className="group/sec border border-neutral-300 p-4">
              <h3 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1.5 mb-3">
                Education
              </h3>
              <div className="space-y-3">
                {data.education.map((edu, i) => (
                  <div key={edu.id} className="group/item print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <EditableText
                        tagName="h4"
                        className="text-[12.5px] font-bold text-black"
                        value={edu.degree}
                        onChange={(val) => updateArray('education', i, 'degree', val)}
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <EditableText
                          className="text-[10px] text-neutral-600"
                          value={edu.session}
                          onChange={(val) => updateArray('education', i, 'session', val)}
                        />
                        <RemoveBtn onClick={() => removeItem('education', i)} className="text-neutral-400" />
                      </div>
                    </div>
                    <EditableText
                      className="text-[11px] text-neutral-700"
                      value={edu.school}
                      onChange={(val) => updateArray('education', i, 'school', val)}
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
          </div>

          <aside data-cv-column className="col-span-4 flex flex-col gap-3.5">
            {data.skills?.length > 0 && (
              <section data-cv-block className="border border-neutral-300 p-4">
                <h3 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1.5 mb-2.5">
                  Core Skills
                </h3>
                <EditableSkillPills
                  skills={data.skills}
                  onUpdate={updateSkill}
                  onRemove={removeSkill}
                  onAdd={() => addSkill('New Skill')}
                  pillClass="bg-white text-black border border-neutral-400"
                />
              </section>
            )}

            <section data-cv-block className="group/sec border border-neutral-300 p-4">
              <h3 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1.5 mb-2.5">
                Competencies
              </h3>
              <div className="space-y-2 text-[10.8px]">
                {data.competencies.map((comp, i) => (
                  <div key={comp.id} className="group/item">
                    <div className="flex items-start justify-between gap-1">
                      <EditableText
                        className="font-bold text-black"
                        value={comp.name}
                        onChange={(val) => updateArray('competencies', i, 'name', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-neutral-400" />
                    </div>
                    <EditableText
                      className="text-neutral-700 leading-snug"
                      value={comp.description}
                      onChange={(val) => updateArray('competencies', i, 'description', val)}
                    />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Competency"
                onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Skill:', description: 'Details' })}
              />
            </section>

            {data.languages?.length > 0 && (
              <section data-cv-block className="border border-neutral-300 p-4">
                <h3 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1.5 mb-2.5">
                  Languages
                </h3>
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

            <section data-cv-block className="group/sec border border-neutral-900 p-4">
              <h3 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1.5 mb-2.5">
                Travel &amp; Legal
              </h3>
              <div className="space-y-1 text-[10.5px]">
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
