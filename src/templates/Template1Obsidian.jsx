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
      className="text-slate-800 font-sans"
      pageBgStyle={{
        backgroundImage:
          'linear-gradient(to right, #0F172A 0%, #0F172A 33%, #FFFFFF 33%, #FFFFFF 100%)',
      }}
      accentColor="#C8A24A"
      headerInsetClass="left-[33%] right-0 px-8"
    >
      <div className="flex w-full">
        {/* LEFT OBSIDIAN RAIL (33%) */}
        <aside data-cv-column className="w-[33%] text-slate-100 px-6 py-7 flex flex-col shrink-0 relative">
          {/* Top gold accent bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#C8A24A] via-[#E2C275] to-[#9E7B2F]" />

          <div className="space-y-5">
            {/* Portrait */}
            <div data-cv-block className="flex flex-col items-center pt-1">
              <div className="p-1 rounded-full bg-gradient-to-b from-[#C8A24A] to-[#C8A24A]/20">
                <PhotoUpload className="w-28 h-28 rounded-full ring-2 ring-[#0F172A]" />
              </div>
            </div>

            {/* Contact */}
            <section data-cv-block className="group/sec">
            <h2 className="font-jakarta text-[10.5px] font-bold tracking-[0.22em] text-[#D4B062] uppercase pb-2 mb-3.5 border-b border-white/10">
              Contact
            </h2>
            <div className="space-y-3 text-[11.5px] text-slate-300">
              {data.contact.map((c, i) => (
                <div key={c.id} className="group/item flex items-start gap-2.5 leading-snug">
                  <span className="mt-0.5 text-[#C8A24A] shrink-0">
                    <ContactIcon icon={c.icon} value={c.value} index={i} size={13} />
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
              text="Add Contact"
              className="text-slate-300"
              onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
            />
          </section>

          {/* Core Competencies */}
          <section data-cv-block className="group/sec">
            <h2 className="font-jakarta text-[10.5px] font-bold tracking-[0.22em] text-[#D4B062] uppercase pb-2 mb-3.5 border-b border-white/10">
              Core Competencies
            </h2>
            <ul className="space-y-3 text-[11.5px] text-slate-300">
              {data.competencies.map((comp, i) => (
                <li key={comp.id} className="group/item flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8A24A] mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <EditableText
                      tagName="span"
                      className="font-semibold text-white mr-1"
                      value={comp.name}
                      onChange={(val) => updateArray('competencies', i, 'name', val)}
                    />
                    <EditableText
                      tagName="span"
                      className="text-slate-300/90"
                      value={comp.description}
                      onChange={(val) => updateArray('competencies', i, 'description', val)}
                    />
                  </div>
                  <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-slate-400" />
                </li>
              ))}
            </ul>
            <AddBtn
              text="Add Competency"
              className="text-slate-300"
              onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'New Skill:', description: 'Key capability' })}
            />
          </section>

          {/* Trade Skills */}
          {data.skills?.length > 0 && (
            <section data-cv-block className="group/sec">
              <h2 className="font-jakarta text-[10.5px] font-bold tracking-[0.22em] text-[#D4B062] uppercase pb-2 mb-3 border-b border-white/10">
                Key Skills
              </h2>
              <EditableSkillPills
                skills={data.skills}
                onUpdate={updateSkill}
                onRemove={removeSkill}
                onAdd={() => addSkill('New Skill')}
                pillClass="bg-white/10 text-slate-200 border border-white/10"
                addClass="text-slate-300"
              />
            </section>
          )}

          {/* Languages */}
          {data.languages?.length > 0 && (
            <section data-cv-block className="group/sec">
              <h2 className="font-jakarta text-[10.5px] font-bold tracking-[0.22em] text-[#D4B062] uppercase pb-2 mb-3 border-b border-white/10">
                Languages (CEFR)
              </h2>
              <EditableLanguagesList
                languages={data.languages}
                onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
                onRemove={(idx) => removeItem('languages', idx)}
                onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
                nameClass="font-semibold text-white"
                levelClass="text-slate-300"
                addClass="text-slate-300"
              />
            </section>
          )}

          {/* Personal Details */}
          <section data-cv-block className="group/sec">
            <h2 className="font-jakarta text-[10.5px] font-bold tracking-[0.22em] text-[#D4B062] uppercase pb-2 mb-3.5 border-b border-white/10">
              Personal Details
            </h2>
            <div className="space-y-3 text-[11.5px]">
              {data.personalDetails.map((pd, i) => (
                <div key={pd.id} className="group/item flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <EditableText
                      className="text-[9.5px] font-semibold tracking-[0.14em] text-slate-400 uppercase mb-0.5"
                      value={pd.label}
                      onChange={(val) => updateArray('personalDetails', i, 'label', val)}
                    />
                    <EditableText
                      className="text-slate-100 font-medium"
                      value={pd.value}
                      onChange={(val) => updateArray('personalDetails', i, 'value', val)}
                    />
                  </div>
                  <RemoveBtn onClick={() => removeItem('personalDetails', i)} className="text-slate-400" />
                </div>
              ))}
            </div>
            <AddBtn
              text="Add Detail"
              className="text-slate-300"
              onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
            />
          </section>
        </div>
      </aside>

      {/* RIGHT MAIN CANVAS (67%) */}
      <main data-cv-column className="w-[67%] px-8 py-7 flex flex-col gap-5">
        {/* Identity Header */}
        <header className="border-l-[3px] border-[#C8A24A] pl-5 py-0.5">
          <EditableText
            tagName="h1"
            className="font-jakarta text-[32px] font-extrabold text-[#0F172A] tracking-tight leading-none uppercase"
            value={data.personal.name}
            onChange={(val) => updatePersonal('name', val)}
          />
          <EditableText
            tagName="p"
            className="font-jakarta text-[14px] font-semibold text-[#A17D2E] tracking-[0.12em] uppercase mt-2"
            value={data.personal.title}
            onChange={(val) => updatePersonal('title', val)}
          />
        </header>

        {/* Professional Summary */}
        <section>
          <div className="flex items-center gap-3 mb-2.5">
            <h3 className="font-jakarta text-[11px] font-bold tracking-[0.2em] text-[#0F172A] uppercase shrink-0">
              Executive Profile
            </h3>
            <div className="h-px bg-slate-200 flex-1" />
          </div>
          <EditableText
            className="text-[12.5px] text-slate-600 leading-[1.7] text-justify"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </section>

        {/* Work Experience */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <h3 className="font-jakarta text-[11px] font-bold tracking-[0.2em] text-[#0F172A] uppercase shrink-0">
              Professional Experience
            </h3>
            <div className="h-px bg-slate-200 flex-1" />
          </div>
          <div className="space-y-5">
            {data.experience.map((exp, i) => (
              <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break relative pl-4 border-l-2 border-slate-200">
                <div className="flex items-start justify-between gap-3 mb-0.5">
                  <div className="flex-1">
                    <EditableText
                      tagName="h4"
                      className="font-jakarta text-[14.5px] font-bold text-[#0F172A]"
                      value={exp.title}
                      onChange={(val) => updateArray('experience', i, 'title', val)}
                    />
                    <EditableText
                      className="text-[12px] font-semibold text-[#A17D2E]"
                      value={exp.company}
                      onChange={(val) => updateArray('experience', i, 'company', val)}
                    />
                    {exp.location && (
                      <EditableText
                        className="text-[11px] text-slate-500"
                        value={exp.location}
                        onChange={(val) => updateArray('experience', i, 'location', val)}
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <EditableText
                      className="text-[10.5px] font-semibold text-[#0F172A] bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full"
                      value={exp.date}
                      onChange={(val) => updateArray('experience', i, 'date', val)}
                    />
                    <RemoveBtn onClick={() => removeItem('experience', i)} className="text-slate-400" />
                  </div>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-[12px] text-slate-600 leading-[1.55]">
                  {exp.bullets.map((b, bIdx) => (
                    <li key={b.id} className="group/item flex items-start gap-2">
                      <span className="text-[#C8A24A] font-bold mt-0.5 shrink-0">▸</span>
                      <EditableText
                        className="flex-1"
                        value={b.text}
                        onChange={(val) => updateBullet(i, bIdx, val)}
                      />
                      <RemoveBtn onClick={() => removeBullet(i, bIdx)} className="text-slate-400" />
                    </li>
                  ))}
                </ul>
                <AddBtn text="Add Bullet" className="text-slate-500" onClick={() => addBullet(i)} />
              </div>
            ))}
          </div>
          <AddBtn
            text="Add Experience"
            className="text-slate-500"
            onClick={() =>
              addItem('experience', {
                id: Date.now().toString(),
                title: 'New Role',
                company: 'Company Name',
                date: '2024 – Present',
                bullets: [{ id: `${Date.now()}-b`, text: 'Key accomplishment or responsibility.' }],
              })
            }
          />
        </section>

        {/* Education */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <h3 className="font-jakarta text-[11px] font-bold tracking-[0.2em] text-[#0F172A] uppercase shrink-0">
              Education & Credentials
            </h3>
            <div className="h-px bg-slate-200 flex-1" />
          </div>
          <div className="space-y-4">
            {data.education.map((edu, i) => (
              <div key={edu.id} data-cv-block className="group/item print-avoid-break bg-slate-50/80 border border-slate-200/80 rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <EditableText
                      tagName="h4"
                      className="font-jakarta text-[13.5px] font-bold text-[#0F172A]"
                      value={edu.degree}
                      onChange={(val) => updateArray('education', i, 'degree', val)}
                    />
                    <EditableText
                      className="text-[12px] text-slate-600 mt-0.5"
                      value={edu.school}
                      onChange={(val) => updateArray('education', i, 'school', val)}
                    />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <EditableText
                      className="text-[10.5px] font-medium text-slate-500"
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
            text="Add Education"
            className="text-slate-500"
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
