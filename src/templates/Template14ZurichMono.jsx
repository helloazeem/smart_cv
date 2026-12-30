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

export default function Template14ZurichMono() {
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
      accentColor="#111111"
      headerInsetClass="left-[31%] right-0 px-8"
    >
      <div className="flex w-full">
        {/* LEFT WHITE RAIL (31%) SEPARATED BY SHARP 1PX BLACK VERTICAL RULE */}
        <aside
          data-cv-column
          className="w-[31%] border-r border-black px-6 py-7 flex flex-col gap-5 shrink-0"
        >
          <div data-cv-block className="flex justify-center">
            <PassportPhoto className="border-black/50" />
          </div>

          <section data-cv-block className="group/sec">
            <h2 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-black pb-1 mb-2.5">
              Contact
            </h2>
            <div className="space-y-1.5 text-[10.5px] text-neutral-800">
              {data.contact.map((c, i) => (
                <div key={c.id} className="group/item flex items-start gap-2 leading-snug">
                  <ContactIcon icon={c.icon} value={c.value} index={i} size={11} className="text-black mt-0.5 shrink-0" />
                  <EditableText
                    value={c.value}
                    onChange={(val) => updateArray('contact', i, 'value', val)}
                    className="flex-1 whitespace-pre-wrap break-words"
                  />
                  <RemoveBtn onClick={() => removeItem('contact', i)} className="text-neutral-400" />
                </div>
              ))}
            </div>
            <AddBtn
              text="Contact"
              onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
            />
          </section>

          {data.skills?.length > 0 && (
            <section data-cv-block>
              <h2 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-black pb-1 mb-2.5">
                Skills
              </h2>
              <EditableSkillPills
                skills={data.skills}
                onUpdate={updateSkill}
                onRemove={removeSkill}
                onAdd={() => addSkill('New Skill')}
                pillClass="bg-white text-black border border-neutral-400"
              />
            </section>
          )}

          {data.languages?.length > 0 && (
            <section data-cv-block>
              <h2 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-black pb-1 mb-2.5">
                Languages
              </h2>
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
            <h2 className="text-[10px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-black pb-1 mb-2.5">
              Travel &amp; Legal
            </h2>
            <div className="space-y-1.5 text-[10.5px]">
              {data.personalDetails.map((pd, i) => (
                <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                  <div className="flex-1">
                    <EditableText
                      className="text-[9px] font-bold tracking-wider text-neutral-500 uppercase"
                      value={pd.label}
                      onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                    />
                    <EditableText
                      className="text-black font-medium"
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

        {/* RIGHT MAIN COLUMN (69%) */}
        <main data-cv-column className="w-[69%] px-8 py-7 flex flex-col gap-5">
          <header className="border-b-2 border-black pb-3.5">
            <EditableText
              tagName="h1"
              className="font-grotesk text-[30px] font-bold text-black tracking-tight leading-none uppercase"
              value={data.personal.name}
              onChange={(val) => updatePersonal('name', val)}
            />
            <EditableText
              tagName="p"
              className="text-[12px] font-semibold text-neutral-700 tracking-[0.08em] uppercase mt-1.5"
              value={data.personal.title}
              onChange={(val) => updatePersonal('title', val)}
            />
          </header>

          <section data-cv-block>
            <h3 className="text-[10.5px] font-extrabold tracking-[0.2em] text-black uppercase mb-1.5">
              Summary
            </h3>
            <EditableText
              className="text-[11.5px] text-neutral-800 leading-[1.58] text-justify"
              value={data.personal.summary}
              onChange={(val) => updatePersonal('summary', val)}
            />
          </section>

          <section className="group/sec">
            <h3 className="text-[10.5px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1 mb-3">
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
                        className="text-[10.5px] font-semibold text-neutral-700"
                        value={exp.date}
                        onChange={(val) => updateArray('experience', i, 'date', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('experience', i)} className="text-neutral-400" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2 text-[11.2px] text-neutral-700 mb-1.5">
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
                  <ul className="space-y-1 text-[11.2px] text-neutral-800 leading-[1.5]">
                    {exp.bullets.map((b, bIdx) => (
                      <li key={b.id} className="group/item flex items-start gap-2">
                        <span className="text-black mt-0.5 shrink-0">•</span>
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
            <h3 className="text-[10.5px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1 mb-2.5">
              Key Competencies
            </h3>
            <div className="space-y-1.5 text-[11.2px] text-neutral-800">
              {data.competencies.map((comp, i) => (
                <div key={comp.id} className="group/item flex items-start gap-1.5">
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
                </div>
              ))}
            </div>
            <AddBtn
              text="Competency"
              onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Competency:', description: 'Details' })}
            />
          </section>

          <section data-cv-block className="group/sec">
            <h3 className="text-[10.5px] font-extrabold tracking-[0.2em] text-black uppercase border-b border-neutral-300 pb-1 mb-2.5">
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
                        className="text-[10.5px] text-neutral-600"
                        value={edu.session}
                        onChange={(val) => updateArray('education', i, 'session', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('education', i)} className="text-neutral-400" />
                    </div>
                  </div>
                  <EditableText
                    className="text-[11.5px] text-neutral-700"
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
        </main>
      </div>
    </A4Page>
  );
}
