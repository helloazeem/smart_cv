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

export default function Template6Studio() {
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
          'linear-gradient(to right, #FFFFFF 0%, #FFFFFF 66%, #F4F2EC 66%, #F4F2EC 100%)',
      }}
      accentColor="#047857"
      headerInsetClass="left-0 right-[34%] px-8"
    >
      <div className="flex w-full">
      {/* LEFT MAIN NARRATIVE (66%) */}
      <main data-cv-column className="w-[66%] px-8 py-7 flex flex-col gap-5">
        {/* Bold Studio Header */}
        <header>
          <EditableText
            tagName="h1"
            className="font-outfit text-[36px] font-extrabold text-slate-950 tracking-tight leading-[1.05] uppercase"
            value={data.personal.name}
            onChange={(val) => updatePersonal('name', val)}
          />
          <div className="flex items-center gap-3 mt-2.5">
            <span className="h-[3px] w-10 bg-[#047857] rounded-full shrink-0" />
            <EditableText
              tagName="p"
              className="font-outfit text-[14.5px] font-semibold text-[#047857] tracking-wide"
              value={data.personal.title}
              onChange={(val) => updatePersonal('title', val)}
            />
          </div>
        </header>

        {/* Summary */}
        <section>
          <h3 className="font-outfit text-[11px] font-bold tracking-[0.2em] text-slate-400 uppercase mb-2.5">
            About
          </h3>
          <EditableText
            className="text-[12.5px] text-slate-600 leading-[1.7] text-justify"
            value={data.personal.summary}
            onChange={(val) => updatePersonal('summary', val)}
          />
        </section>

        {/* Experience */}
        <section>
          <h3 className="font-outfit text-[11px] font-bold tracking-[0.2em] text-slate-400 uppercase mb-4">
            Experience
          </h3>
          <div className="space-y-6">
            {data.experience.map((exp, i) => (
              <div key={exp.id} data-cv-block className="group/item group/sec print-avoid-break">
                <div className="flex items-baseline justify-between gap-2">
                  <EditableText
                    tagName="h4"
                    className="font-outfit text-[15px] font-bold text-slate-900"
                    value={exp.title}
                    onChange={(val) => updateArray('experience', i, 'title', val)}
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <EditableText
                      className="text-[11px] font-semibold text-[#047857]"
                      value={exp.date}
                      onChange={(val) => updateArray('experience', i, 'date', val)}
                    />
                    <RemoveBtn onClick={() => removeItem('experience', i)} className="text-slate-400" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mb-2.5 flex-wrap">
                  <EditableText
                    className="text-[12.5px] font-medium text-slate-500"
                    value={exp.company}
                    onChange={(val) => updateArray('experience', i, 'company', val)}
                  />
                  {exp.location && (
                    <>
                      <span className="text-slate-300">·</span>
                      <EditableText
                        className="text-[11px] text-slate-400"
                        value={exp.location}
                        onChange={(val) => updateArray('experience', i, 'location', val)}
                      />
                    </>
                  )}
                </div>
                <ul className="space-y-1.5 text-[12px] text-slate-600 leading-[1.58]">
                  {exp.bullets.map((b, bIdx) => (
                    <li key={b.id} className="group/item flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#047857] mt-1.5 shrink-0" />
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
                company: 'Studio / Company',
                date: '2024 – Present',
                bullets: [{ id: `${Date.now()}-b`, text: 'Key contribution.' }],
              })
            }
          />
        </section>

        {/* Education */}
        <section>
          <h3 className="font-outfit text-[11px] font-bold tracking-[0.2em] text-slate-400 uppercase mb-4">
            Education
          </h3>
          <div className="space-y-4">
            {data.education.map((edu, i) => (
              <div key={edu.id} data-cv-block className="group/item print-avoid-break pb-3 border-b border-slate-100 last:border-0">
                <div className="flex items-baseline justify-between gap-2">
                  <EditableText
                    tagName="h4"
                    className="font-outfit text-[14px] font-bold text-slate-900"
                    value={edu.degree}
                    onChange={(val) => updateArray('education', i, 'degree', val)}
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <EditableText
                      className="text-[10.5px] font-medium text-slate-500"
                      value={edu.session}
                      onChange={(val) => updateArray('education', i, 'session', val)}
                    />
                    <RemoveBtn onClick={() => removeItem('education', i)} className="text-slate-400" />
                  </div>
                </div>
                <EditableText
                  className="text-[12px] text-[#047857] font-medium mt-0.5"
                  value={edu.school}
                  onChange={(val) => updateArray('education', i, 'school', val)}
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
            text="Add Education"
            className="text-slate-500"
            onClick={() =>
              addItem('education', { id: Date.now().toString(), degree: 'Degree', school: 'School', session: 'Session', details: [] })
            }
          />
        </section>
      </main>

      {/* RIGHT WARM STONE SIDEBAR (34%) */}
      <aside data-cv-column className="w-[34%] border-l border-stone-200/80 px-6 py-7 flex flex-col gap-5 shrink-0">
        {/* Studio Portrait */}
        <PhotoUpload className="w-full aspect-square max-w-[148px] mx-auto rounded-2xl shadow-md ring-4 ring-white" />

        {/* Contact */}
        <section data-cv-block className="group/sec">
          <h2 className="font-outfit text-[10.5px] font-bold tracking-[0.2em] text-[#047857] uppercase pb-2 mb-3 border-b border-stone-300/80">
            Contact
          </h2>
          <div className="space-y-2.5 text-[11.5px] text-stone-700">
            {data.contact.map((c, i) => (
              <div key={c.id} className="group/item flex items-start gap-2.5 leading-snug">
                <span className="mt-0.5 text-[#047857] shrink-0">
                  <ContactIcon icon={c.icon} value={c.value} index={i} size={13} />
                </span>
                <EditableText
                  value={c.value}
                  onChange={(val) => updateArray('contact', i, 'value', val)}
                  className="flex-1 whitespace-pre-wrap break-words"
                />
                <RemoveBtn onClick={() => removeItem('contact', i)} className="text-stone-400" />
              </div>
            ))}
          </div>
          <AddBtn
            text="Add Contact"
            className="text-stone-600"
            onClick={() => addItem('contact', { id: Date.now().toString(), icon: 'misc', value: 'New contact' })}
          />
        </section>

        {/* Core Competencies */}
        <section data-cv-block className="group/sec">
          <h2 className="font-outfit text-[10.5px] font-bold tracking-[0.2em] text-[#047857] uppercase pb-2 mb-3 border-b border-stone-300/80">
            Competencies
          </h2>
          <div className="space-y-3 text-[11.5px]">
            {data.competencies.map((comp, i) => (
              <div key={comp.id} className="group/item pb-2.5 border-b border-stone-200/80 last:border-0">
                <div className="flex items-start justify-between gap-1">
                  <EditableText
                    className="font-bold text-stone-900"
                    value={comp.name}
                    onChange={(val) => updateArray('competencies', i, 'name', val)}
                  />
                  <RemoveBtn onClick={() => removeItem('competencies', i)} className="text-stone-400" />
                </div>
                <EditableText
                  className="text-stone-600 mt-0.5 leading-snug"
                  value={comp.description}
                  onChange={(val) => updateArray('competencies', i, 'description', val)}
                />
              </div>
            ))}
          </div>
          <AddBtn
            text="Add Competency"
            className="text-stone-600"
            onClick={() => addItem('competencies', { id: Date.now().toString(), name: 'Skill:', description: 'Description' })}
          />
        </section>

        {/* Trade Skills */}
        {data.skills?.length > 0 && (
          <section data-cv-block>
            <h2 className="font-outfit text-[10.5px] font-bold tracking-[0.2em] text-[#047857] uppercase pb-2 mb-3 border-b border-stone-300/80">
              Trade Skills
            </h2>
            <EditableSkillPills
              skills={data.skills}
              onUpdate={updateSkill}
              onRemove={removeSkill}
              onAdd={() => addSkill('New Skill')}
              pillClass="bg-white text-stone-800 border border-stone-300/80"
              addClass="text-stone-600"
            />
          </section>
        )}

        {/* Languages */}
        {data.languages?.length > 0 && (
          <section data-cv-block>
            <h2 className="font-outfit text-[10.5px] font-bold tracking-[0.2em] text-[#047857] uppercase pb-2 mb-3 border-b border-stone-300/80">
              Languages (CEFR)
            </h2>
            <EditableLanguagesList
              languages={data.languages}
              onUpdate={(idx, field, val) => updateArray('languages', idx, field, val)}
              onRemove={(idx) => removeItem('languages', idx)}
              onAdd={() => addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })}
              nameClass="font-semibold text-stone-900"
              levelClass="text-stone-600"
              addClass="text-stone-600"
            />
          </section>
        )}

        {/* Personal Details */}
        <section data-cv-block className="group/sec">
          <h2 className="font-outfit text-[10.5px] font-bold tracking-[0.2em] text-[#047857] uppercase pb-2 mb-3 border-b border-stone-300/80">
            Personal Details
          </h2>
          <div className="space-y-2.5 text-[11.5px]">
            {data.personalDetails.map((pd, i) => (
              <div key={pd.id} className="group/item flex items-start justify-between gap-1">
                <div>
                  <EditableText
                    className="text-[9.5px] font-bold tracking-wider text-stone-400 uppercase"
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
            className="text-stone-600"
            onClick={() => addItem('personalDetails', { id: Date.now().toString(), label: 'DETAIL', value: 'Value' })}
          />
        </section>
      </aside>
      </div>
    </A4Page>
  );
}
