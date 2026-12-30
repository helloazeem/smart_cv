import { useCV, EditableText } from '../context/CVContext';
import {
  A4Page,
  PassportPhoto,
  AddBtn,
  RemoveBtn,
  EditableEduDetails,
  EditableSkillPills,
  EditableLanguagesList,
} from './shared';

const DashHeading = ({ children }) => (
  <h3 className="flex items-center gap-2 text-[10.5px] font-extrabold tracking-[0.16em] text-[#1E4E5F] uppercase mb-2.5">
    <span className="inline-block w-3.5 h-[2px] bg-[#1E4E5F] shrink-0" />
    <span>{children}</span>
  </h3>
);

export default function Template1EuroExecutive() {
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

  const findDetail = (keywords) =>
    data.personalDetails.find((pd) =>
      keywords.some((k) => (pd.label || '').toLowerCase().includes(k))
    );

  const nationality = findDetail(['nationality']);
  const dob = findDetail(['birth', 'dob']);
  const passportNo = findDetail(['passport no']);
  const phoneContact = data.contact.find((c) => c.icon === 'phone') || data.contact[0];
  const addressContact =
    data.contact.find((c) => c.icon === 'location') || data.contact[data.contact.length - 1];

  return (
    <A4Page
      className="bg-white text-slate-800 font-sans"
      accentColor="#1E4E5F"
      headerInsetClass="left-0 right-0 px-10"
    >
      <div className="px-10 py-8 flex flex-col gap-5">
        {/* TOP HEADER: IDENTITY + 2-COL META LEFT, 35×45mm PASSPORT PHOTO RIGHT */}
        <header className="flex items-start justify-between gap-6 pb-4 border-b border-slate-200">
          <div className="flex-1 min-w-0">
            <EditableText
              tagName="h1"
              className="font-jakarta text-[30px] font-extrabold text-slate-950 tracking-tight leading-none uppercase"
              value={data.personal.name}
              onChange={(val) => updatePersonal('name', val)}
            />
            <EditableText
              tagName="p"
              className="text-[11.5px] font-bold text-[#1E4E5F] tracking-[0.06em] uppercase mt-1.5"
              value={data.personal.title}
              onChange={(val) => updatePersonal('title', val)}
            />

            {/* Structured 2-Column Identity & Contact Grid (Matches Uploaded PDF) */}
            <div className="mt-3.5 grid grid-cols-2 gap-x-6 gap-y-1 text-[10.8px] text-slate-700">
              {nationality && (
                <div className="flex items-baseline gap-1">
                  <span className="font-bold text-slate-900 shrink-0">Nationality:</span>
                  <span>{nationality.value}</span>
                </div>
              )}
              {phoneContact && (
                <div className="flex items-baseline gap-1">
                  <span className="font-bold text-slate-900 shrink-0">Phone / WhatsApp:</span>
                  <EditableText
                    tagName="span"
                    value={phoneContact.value}
                    onChange={(val) => {
                      const idx = data.contact.findIndex((c) => c.id === phoneContact.id);
                      if (idx >= 0) updateArray('contact', idx, 'value', val);
                    }}
                  />
                </div>
              )}
              {dob && (
                <div className="flex items-baseline gap-1">
                  <span className="font-bold text-slate-900 shrink-0">Date of Birth:</span>
                  <span>{dob.value}</span>
                </div>
              )}
              {passportNo && (
                <div className="flex items-baseline gap-1">
                  <span className="font-bold text-slate-900 shrink-0">Passport No:</span>
                  <span>{passportNo.value}</span>
                </div>
              )}
              {addressContact && addressContact.id !== phoneContact?.id && (
                <div className="col-span-2 flex items-baseline gap-1">
                  <span className="font-bold text-slate-900 shrink-0">Address:</span>
                  <EditableText
                    tagName="span"
                    value={addressContact.value.replace(/\n/g, ', ')}
                    onChange={(val) => {
                      const idx = data.contact.findIndex((c) => c.id === addressContact.id);
                      if (idx >= 0) updateArray('contact', idx, 'value', val);
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          <PassportPhoto className="shadow-xs" />
        </header>

        {/* FULL-WIDTH PROFESSIONAL SUMMARY */}
        <section data-cv-block>
          <DashHeading>Professional Summary</DashHeading>
          <EditableText
            className="text-[11.5px] text-slate-700 leading-[1.58] text-justify"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </section>

        {/* 2-COLUMN BODY (63% / 37%) */}
        <div className="grid grid-cols-12 gap-7">
          {/* LEFT COLUMN (8 cols): WORK EXPERIENCE + KEY COMPETENCIES */}
          <main data-cv-column className="col-span-8 flex flex-col gap-5">
            {/* Work Experience */}
            <section className="group/sec">
              <DashHeading>Work Experience</DashHeading>
              <div className="space-y-4">
                {data.experience.map((exp, i) => (
                  <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <EditableText
                          tagName="span"
                          className="text-[12.5px] font-bold text-slate-950"
                          value={exp.title}
                          onChange={(val) => updateArray('experience', i, 'title', val)}
                        />
                        {exp.company && (
                          <>
                            <span className="text-slate-400 mx-1">—</span>
                            <EditableText
                              tagName="span"
                              className="text-[12px] text-slate-600"
                              value={exp.company}
                              onChange={(val) => updateArray('experience', i, 'company', val)}
                            />
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <EditableText
                          className="text-[10.5px] text-slate-500 font-medium"
                          value={exp.date}
                          onChange={(val) => updateArray('experience', i, 'date', val)}
                        />
                        <RemoveBtn onClick={() => removeItem('experience', i)} className="text-slate-400" />
                      </div>
                    </div>

                    {exp.location && (
                      <EditableText
                        className="text-[11px] font-medium text-[#1E4E5F] mt-0.5 mb-2"
                        value={exp.location}
                        onChange={(val) => updateArray('experience', i, 'location', val)}
                      />
                    )}

                    <ul className="space-y-1 text-[11.2px] text-slate-700 leading-[1.5]">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={b.id} className="group/item flex items-start gap-2">
                          <span className="text-[#1E4E5F] text-[9px] mt-1 shrink-0">▪</span>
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
                    title: 'Role Title',
                    company: 'Company Name',
                    location: 'Dhaka, Bangladesh',
                    date: '2024 – Present',
                    bullets: [{ id: `${Date.now()}-b`, text: 'Key responsibility.' }],
                  })
                }
              />
            </section>

            {/* Key Operational Competencies */}
            <section data-cv-block className="group/sec">
              <DashHeading>Key Competencies</DashHeading>
              <ul className="space-y-1.5 text-[11.2px] text-slate-700 leading-[1.5]">
                {data.competencies.map((comp, i) => (
                  <li key={comp.id} className="group/item flex items-start gap-2">
                    <span className="text-[#1E4E5F] text-[9px] mt-1 shrink-0">▪</span>
                    <div className="flex-1">
                      <EditableText
                        tagName="span"
                        className="font-bold text-slate-900 mr-1"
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
                  addItem('competencies', { id: Date.now().toString(), name: 'Competency:', description: 'Details' })
                }
              />
            </section>
          </main>

          {/* RIGHT COLUMN (4 cols): SKILLS + EDUCATION + LANGUAGES + TRAVEL & LEGAL */}
          <aside data-cv-column className="col-span-4 flex flex-col gap-5">
            {/* Skills Pills */}
            {data.skills?.length > 0 && (
              <section data-cv-block>
                <DashHeading>Core Skills</DashHeading>
                <EditableSkillPills
                  skills={data.skills}
                  onUpdate={updateSkill}
                  onRemove={removeSkill}
                  onAdd={() => addSkill('New Skill')}
                  pillClass="bg-[#F1F5F9] text-[#1E4E5F] border border-slate-200/80"
                />
              </section>
            )}

            {/* Education */}
            <section data-cv-block className="group/sec">
              <DashHeading>Education</DashHeading>
              <div className="space-y-3">
                {data.education.map((edu, i) => (
                  <div key={edu.id} className="group/item print-avoid-break">
                    <div className="flex items-start justify-between gap-1">
                      <EditableText
                        tagName="h4"
                        className="text-[11.5px] font-bold text-slate-950 leading-snug"
                        value={edu.degree}
                        onChange={(val) => updateArray('education', i, 'degree', val)}
                      />
                      <RemoveBtn onClick={() => removeItem('education', i)} className="text-slate-400" />
                    </div>
                    <EditableText
                      className="text-[11px] font-semibold text-[#1E4E5F] mt-0.5 leading-snug"
                      value={edu.school}
                      onChange={(val) => updateArray('education', i, 'school', val)}
                    />
                    <EditableText
                      className="text-[10.5px] text-slate-500 mt-0.5"
                      value={edu.session}
                      onChange={(val) => updateArray('education', i, 'session', val)}
                    />
                    <EditableEduDetails
                      details={edu.details}
                      eduIndex={i}
                      updateEducationDetail={updateEducationDetail}
                      variant="grid"
                      labelClass="font-semibold text-slate-800"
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
                    degree: 'Degree',
                    school: 'School',
                    session: 'Year · GPA',
                    details: [],
                  })
                }
              />
            </section>

            {/* Languages (CEFR) */}
            {data.languages?.length > 0 && (
              <section data-cv-block>
                <DashHeading>Languages (CEFR)</DashHeading>
                <EditableLanguagesList
                  languages={data.languages}
                  onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                  onRemove={(idx) => removeItem('languages', idx)}
                  onAdd={() =>
                    addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })
                  }
                  nameClass="font-bold text-slate-900"
                  levelClass="text-slate-600"
                />
              </section>
            )}

            {/* Travel & Legal */}
            <section data-cv-block className="group/sec">
              <DashHeading>Travel &amp; Legal</DashHeading>
              <div className="space-y-1 text-[10.5px] leading-snug">
                {data.personalDetails.map((pd, i) => (
                  <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                    <div className="flex-1">
                      <EditableText
                        tagName="span"
                        className="font-bold text-slate-900 mr-1"
                        value={`${pd.label}:`}
                        onChange={(val) =>
                          updateArray('personalDetails', i, 'label', val.replace(/:$/, ''))
                        }
                      />
                      <EditableText
                        tagName="span"
                        className="text-slate-700"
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
                onClick={() =>
                  addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })
                }
              />
            </section>
          </aside>
        </div>
      </div>
    </A4Page>
  );
}
