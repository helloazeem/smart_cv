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

const BarHeading = ({ children }) => (
  <h3 className="font-outfit text-[10.5px] font-extrabold tracking-[0.2em] text-black uppercase border-b-2 border-black pb-1 mb-2.5">
    {children}
  </h3>
);

export default function Template15ViennaMono() {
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
      <div className="px-10 py-7 flex flex-col gap-4">
        {/* TOP-LEFT 35×45mm PHOTO + IDENTITY & CONTACT */}
        <header className="flex items-start gap-6 pb-4 border-b-2 border-black">
          <PassportPhoto className="border-black/50" />
          <div className="flex-1 min-w-0">
            <EditableText
              tagName="h1"
              className="font-outfit text-[30px] font-extrabold text-black tracking-tight leading-none uppercase"
              value={data.personal.name}
              onChange={(val) => updatePersonal('name', val)}
            />
            <EditableText
              tagName="p"
              className="font-outfit text-[12px] font-bold text-neutral-700 tracking-[0.08em] uppercase mt-1.5"
              value={data.personal.title}
              onChange={(val) => updatePersonal('title', val)}
            />
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[10.8px] text-neutral-800">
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
          </div>
        </header>

        {/* SUMMARY */}
        <section data-cv-block>
          <BarHeading>Professional Summary</BarHeading>
          <EditableText
            className="text-[11.5px] text-neutral-800 leading-[1.58] text-justify"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </section>

        {/* WORK EXPERIENCE */}
        <section className="group/sec">
          <BarHeading>Work Experience</BarHeading>
          <div className="space-y-3.5">
            {data.experience.map((exp, i) => (
              <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <EditableText
                      tagName="h4"
                      className="font-outfit text-[13px] font-bold text-black"
                      value={exp.title}
                      onChange={(val) => updateArray('experience', i, 'title', val)}
                    />
                    <span className="text-neutral-400">|</span>
                    <EditableText
                      className="text-[11.5px] font-semibold text-neutral-800"
                      value={exp.company}
                      onChange={(val) => updateArray('experience', i, 'company', val)}
                    />
                    {exp.location && (
                      <EditableText
                        className="text-[10.8px] text-neutral-600"
                        value={`(${exp.location})`}
                        onChange={(val) => updateArray('experience', i, 'location', val.replace(/^\(|\)$/g, ''))}
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <EditableText
                      className="text-[10.5px] font-bold text-black"
                      value={exp.date}
                      onChange={(val) => updateArray('experience', i, 'date', val)}
                    />
                    <RemoveBtn onClick={() => removeItem('experience', i)} className="text-neutral-400" />
                  </div>
                </div>
                <ul className="mt-1.5 space-y-1 text-[11.2px] text-neutral-800 leading-[1.48]">
                  {exp.bullets.map((b, bIdx) => (
                    <li key={b.id} className="group/item flex items-start gap-2">
                      <span className="text-black mt-0.5 shrink-0">▪</span>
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

        {/* SKILLS & COMPETENCIES */}
        <section data-cv-block className="group/sec">
          <BarHeading>Skills &amp; Key Competencies</BarHeading>
          {data.skills?.length > 0 && (
            <div className="mb-2.5">
              <EditableSkillPills
                skills={data.skills}
                onUpdate={updateSkill}
                onRemove={removeSkill}
                onAdd={() => addSkill('New Skill')}
                pillClass="bg-white text-black border border-neutral-500"
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[11px] text-neutral-800">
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

        {/* EDUCATION + LANGUAGES */}
        <div data-cv-block className="grid grid-cols-12 gap-6">
          <section className="col-span-7 group/sec">
            <BarHeading>Education</BarHeading>
            <div className="space-y-2.5">
              {data.education.map((edu, i) => (
                <div key={edu.id} className="group/item print-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <EditableText
                      tagName="h4"
                      className="text-[12px] font-bold text-black"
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

          <section className="col-span-5">
            {data.languages?.length > 0 && (
              <>
                <BarHeading>Languages (CEFR)</BarHeading>
                <EditableLanguagesList
                  languages={data.languages}
                  onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                  onRemove={(idx) => removeItem('languages', idx)}
                  onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                  nameClass="font-bold text-black"
                  levelClass="text-neutral-700"
                />
              </>
            )}
          </section>
        </div>

        {/* TRAVEL & LEGAL FOOTER */}
        <section data-cv-block className="group/sec">
          <BarHeading>Travel &amp; Legal Details</BarHeading>
          <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-[10.5px]">
            {data.personalDetails.map((pd, i) => (
              <div key={pd.id} className="group/item flex items-baseline gap-1">
                <EditableText
                  tagName="span"
                  className="font-bold text-black shrink-0"
                  value={`${pd.label}:`}
                  onChange={(val) => updateArray('personalDetails', i, 'label', val.replace(/:$/, ''))}
                />
                <EditableText
                  tagName="span"
                  className="text-neutral-800"
                  value={pd.value}
                  onChange={(val) => updateArray('personalDetails', i, 'value', val)}
                />
                <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-neutral-400" />
              </div>
            ))}
          </div>
          <AddBtn
            text="Detail"
            onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
          />
        </section>
      </div>
    </A4Page>
  );
}
