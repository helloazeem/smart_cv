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

export default function Template1Obsidian() {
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
      className="bg-white text-slate-800 font-sans"
      accentColor="#9A7B2C"
      headerInsetClass="left-[33%] right-0 px-8"
    >
      <div className="h-[3px] w-full bg-[#0F172A]" />
      <div className="flex w-full">
        {/* LEFT WHITE RAIL WITH HAIRLINE BORDER (33%) */}
        <aside
          data-cv-column
          className="w-[33%] text-slate-700 px-6 py-7 flex flex-col shrink-0 border-r border-slate-200"
        >
          <div className="space-y-5">
            {/* Portrait (35×45mm) */}
            <div data-cv-block className="flex flex-col items-center">
              <PassportPhoto />
            </div>

            {/* Contact */}
            <section data-cv-block className="group/sec">
              <h2 className="font-jakarta text-[10px] font-bold tracking-[0.2em] text-[#9A7B2C] uppercase pb-1.5 mb-2.5 border-b border-slate-200">
                Contact
              </h2>
              <div className="space-y-2 text-[11px] text-slate-700">
                {data.contact.map((c, i) => (
                  <div key={c.id} className="group/item flex items-start gap-2 leading-snug">
                    <span className="mt-0.5 text-[#9A7B2C] shrink-0">
                      <ContactIcon icon={c.icon} value={c.value} index={i} size={12} />
                    </span>
                    <EditableText
                      value={c.value}
                      onChange={(val) => updateArray('contact', i, 'value', val)}
                      className="flex-1 whitespace-pre-wrap break-words"
                    />
                    <RemoveBtn onClick={() => removeItem('contact', i)} className="text-slate-400" />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Contact"
                onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
              />
            </section>

            {/* Core Competencies */}
            <section data-cv-block className="group/sec">
              <h2 className="font-jakarta text-[10px] font-bold tracking-[0.2em] text-[#9A7B2C] uppercase pb-1.5 mb-2.5 border-b border-slate-200">
                Core Competencies
              </h2>
              <ul className="space-y-2.5 text-[11px] text-slate-600">
                {data.competencies.map((comp, i) => (
                  <li key={comp.id} className="group/item flex items-start gap-2 leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9A7B2C] mt-1.5 shrink-0" />
                    <div className="flex-1">
                      <EditableText
                        tagName="span"
                        className="font-semibold text-slate-900 mr-1"
                        value={comp.name}
                        onChange={(val) => updateArray('competencies', i, 'name', val)}
                      />
                      <EditableText
                        tagName="span"
                        value={comp.description}
                        onChange={(val) => updateArray('competencies', i, 'description', val)}
                      />
                    </div>
                    <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-slate-400" />
                  </li>
                ))}
              </ul>
              <AddBtn
                text="Competency"
                onClick={() =>
                  addItem('competencies', { id: Date.now().toString(), name: 'New Skill:', description: 'Key capability' })
                }
              />
            </section>

            {/* Trade Skills */}
            {data.skills?.length > 0 && (
              <section data-cv-block>
                <h2 className="font-jakarta text-[10px] font-bold tracking-[0.2em] text-[#9A7B2C] uppercase pb-1.5 mb-2.5 border-b border-slate-200">
                  Key Skills
                </h2>
                <EditableSkillPills
                  skills={data.skills}
                  onUpdate={updateSkill}
                  onRemove={removeSkill}
                  onAdd={() => addSkill('New Skill')}
                  pillClass="bg-white text-slate-800 border border-slate-300"
                />
              </section>
            )}

            {/* Languages */}
            {data.languages?.length > 0 && (
              <section data-cv-block>
                <h2 className="font-jakarta text-[10px] font-bold tracking-[0.2em] text-[#9A7B2C] uppercase pb-1.5 mb-2.5 border-b border-slate-200">
                  Languages (CEFR)
                </h2>
                <EditableLanguagesList
                  languages={data.languages}
                  onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                  onRemove={(idx) => removeItem('languages', idx)}
                  onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                  nameClass="font-semibold text-slate-900"
                  levelClass="text-slate-600"
                />
              </section>
            )}

            {/* Travel & Personal */}
            <section data-cv-block className="group/sec">
              <h2 className="font-jakarta text-[10px] font-bold tracking-[0.2em] text-[#9A7B2C] uppercase pb-1.5 mb-2.5 border-b border-slate-200">
                Travel &amp; Personal
              </h2>
              <div className="space-y-1.5 text-[10.5px]">
                {data.personalDetails.map((pd, i) => (
                  <div key={pd.id} className="group/item flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <EditableText
                        className="text-[9px] font-semibold tracking-[0.12em] text-slate-400 uppercase"
                        value={pd.label}
                        onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                      />
                      <EditableText
                        className="text-slate-800 font-medium"
                        value={pd.value}
                        onChange={(val) => updateArray('personalDetails', i, 'value', val)}
                      />
                    </div>
                    <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-slate-400" />
                  </div>
                ))}
              </div>
              <AddBtn
                text="Detail"
                onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
              />
            </section>
          </div>
        </aside>

        {/* RIGHT MAIN CANVAS (67%) */}
        <main data-cv-column className="w-[67%] px-8 py-7 flex flex-col gap-5">
          {/* Identity Header */}
          <header className="border-l-[3px] border-[#9A7B2C] pl-4 py-0.5">
            <EditableText
              tagName="h1"
              className="font-jakarta text-[30px] font-extrabold text-[#0F172A] tracking-tight leading-none uppercase"
              value={data.personal.name}
              onChange={(val) => updatePersonal('name', val)}
            />
            <EditableText
              tagName="p"
              className="font-jakarta text-[12.5px] font-semibold text-[#9A7B2C] tracking-[0.1em] uppercase mt-1.5"
              value={data.personal.title}
              onChange={(val) => updatePersonal('title', val)}
            />
          </header>

          {/* Professional Summary */}
          <section data-cv-block>
            <div className="flex items-center gap-3 mb-2">
              <h3 className="font-jakarta text-[10.5px] font-bold tracking-[0.2em] text-[#0F172A] uppercase shrink-0">
                Executive Profile
              </h3>
              <div className="h-px bg-slate-200 flex-1" />
            </div>
            <EditableText
              className="text-[11.5px] text-slate-600 leading-[1.6] text-justify"
              value={data.personal.summary}
              onChange={(val) => updatePersonal('summary', val)}
            />
          </section>

          {/* Work Experience */}
          <section className="group/sec">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="font-jakarta text-[10.5px] font-bold tracking-[0.2em] text-[#0F172A] uppercase shrink-0">
                Professional Experience
              </h3>
              <div className="h-px bg-slate-200 flex-1" />
            </div>
            <div className="space-y-4">
              {data.experience.map((exp, i) => (
                <div
                  key={exp.id}
                  data-cv-block
                  className="group/item group/sec print-avoid-break relative pl-3.5 border-l-2 border-slate-200"
                >
                  <div className="flex items-start justify-between gap-3 mb-0.5">
                    <div className="flex-1">
                      <EditableText
                        tagName="h4"
                        className="font-jakarta text-[13.5px] font-bold text-[#0F172A]"
                        value={exp.title}
                        onChange={(val) => updateArray('experience', i, 'title', val)}
                      />
                      <EditableText
                        className="text-[11.5px] font-semibold text-[#9A7B2C]"
                        value={exp.company}
                        onChange={(val) => updateArray('experience', i, 'company', val)}
                      />
                      {exp.location && (
                        <EditableText
                          className="text-[10.5px] text-slate-500"
                          value={exp.location}
                          onChange={(val) => updateArray('experience', i, 'location', val)}
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <EditableText
                        className="text-[10px] font-semibold text-[#0F172A] border border-slate-300 px-2 py-0.5 rounded-full"
                        value={exp.date}
                        onChange={(val) => updateArray('experience', i, 'date', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('experience', i)} className="text-slate-400" />
                    </div>
                  </div>
                  <ul className="mt-2 space-y-1 text-[11.2px] text-slate-600 leading-[1.5]">
                    {exp.bullets.map((b, bIdx) => (
                      <li key={b.id} className="group/item flex items-start gap-2">
                        <span className="text-[#9A7B2C] font-bold mt-0.5 shrink-0">▸</span>
                        <EditableText
                          className="flex-1"
                          value={b.text}
                          onChange={(val) => updateBullet(i, bIdx, val)}
                        />
                        <RemoveBtn onClick={() => removeBullet(i, bIdx)} className="text-slate-400" />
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
                  title: 'New Role',
                  company: 'Company Name',
                  location: 'Dhaka, Bangladesh',
                  date: '2024 – Present',
                  bullets: [{ id: `${Date.now()}-b`, text: 'Key accomplishment.' }],
                })
              }
            />
          </section>

          {/* Education */}
          <section className="group/sec">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="font-jakarta text-[10.5px] font-bold tracking-[0.2em] text-[#0F172A] uppercase shrink-0">
                Education &amp; Credentials
              </h3>
              <div className="h-px bg-slate-200 flex-1" />
            </div>
            <div className="space-y-3">
              {data.education.map((edu, i) => (
                <div
                  key={edu.id}
                  data-cv-block
                  className="group/item print-avoid-break border border-slate-200 rounded-lg p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <EditableText
                        tagName="h4"
                        className="font-jakarta text-[12.5px] font-bold text-[#0F172A]"
                        value={edu.degree}
                        onChange={(val) => updateArray('education', i, 'degree', val)}
                      />
                      <EditableText
                        className="text-[11.5px] text-slate-600 mt-0.5"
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
                    variant="grid"
                    labelClass="font-semibold text-[#0F172A]"
                    valueClass="text-slate-600"
                  />
                </div>
              ))}
            </div>
            <AddBtn
              text="Education"
              onClick={() =>
                addItem('education', {
                  id: Date.now().toString(),
                  degree: 'Degree / Diploma',
                  school: 'Institution Name',
                  session: '2020 – 2024',
                  details: [],
                })
              }
            />
          </section>
        </main>
      </div>
    </A4Page>
  );
}
