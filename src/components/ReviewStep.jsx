import { useState } from 'react';
import {
  User,
  Sparkles,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Camera,
  X,
  Loader2,
  Briefcase,
  GraduationCap,
  Shield,
  Award,
  Phone,
  Tags,
  Languages,
} from 'lucide-react';
import { useCV } from '../context/CVContext';
import PhotoStudio from './PhotoStudio';
import { polishSummaryWithAI } from '../services/aiExtractor';

export default function ReviewStep({ onBack, onNext }) {
  const {
    data,
    passportFields,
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
    addEducationDetail,
    togglePassportField,
    updatePassportField,
    addPassportField,
    removePassportField,
  } = useCV();

  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [polishing, setPolishing] = useState(false);
  const [polishError, setPolishError] = useState('');

  const handlePolishSummary = async () => {
    setPolishing(true);
    setPolishError('');
    try {
      const polished = await polishSummaryWithAI(data);
      if (polished) updatePersonal('summary', polished);
    } catch (err) {
      setPolishError(err.message || 'Could not polish summary.');
    } finally {
      setPolishing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Review &amp; Fine-Tune Your CV Data
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Toggle Travel &amp; Legal passport fields, edit generated Bangladesh experience, skills, or languages, then pick a template.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft size={14} /> Back
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs sm:text-sm font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.3)] cursor-pointer"
          >
            Choose Template &amp; Print
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* 1. IDENTITY & PHOTO */}
        <section className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <User size={15} className="text-indigo-400" />
            Identity &amp; Professional Summary
          </div>

          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="flex flex-col items-center gap-2 shrink-0">
              <div className="w-24 h-28 rounded-xl overflow-hidden border border-white/15 bg-slate-950">
                <img
                  src={data.personal.photoUrl}
                  alt="Candidate"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Camera size={11} /> Resize / Crop
              </button>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={data.personal.name}
                    onChange={(e) => updatePersonal('name', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs font-semibold text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Headline / Role Title
                  </label>
                  <input
                    type="text"
                    value={data.personal.title}
                    onChange={(e) => updatePersonal('title', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-400">
                    Professional Summary
                  </label>
                  <button
                    type="button"
                    disabled={polishing}
                    onClick={handlePolishSummary}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-300 hover:text-indigo-200 disabled:opacity-50 cursor-pointer"
                  >
                    {polishing ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      <Sparkles size={11} />
                    )}
                    AI Polish Summary
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={data.personal.summary}
                  onChange={(e) => updatePersonal('summary', e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-slate-200 leading-relaxed"
                />
                {polishError && <p className="text-[11px] text-red-400 mt-1">{polishError}</p>}
              </div>
            </div>
          </div>
        </section>

        {/* 2. TRAVEL, LEGAL & PERSONAL DETAILS (WITH TOGGLES) */}
        <section className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Shield size={15} className="text-emerald-400" />
                Travel, Legal &amp; Personal Details
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Toggle which passport &amp; personal fields appear on your printed CV.
              </p>
            </div>
            <button
              type="button"
              onClick={() => addPassportField('CUSTOM DETAIL', 'Value')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus size={12} /> Add Detail
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {passportFields.map((pf) => (
              <div
                key={pf.id}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  pf.enabled
                    ? 'bg-slate-950/80 border-emerald-500/30'
                    : 'bg-slate-950/35 border-white/5 opacity-65'
                }`}
              >
                <button
                  type="button"
                  role="switch"
                  aria-checked={pf.enabled}
                  onClick={() => togglePassportField(pf.id)}
                  title={pf.enabled ? 'Visible on CV (click to hide)' : 'Hidden from CV (click to show)'}
                  className={`relative w-9 h-5 rounded-full transition-colors shrink-0 cursor-pointer ${
                    pf.enabled ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                      pf.enabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={pf.label}
                      onChange={(e) => updatePassportField(pf.id, 'label', e.target.value)}
                      className="bg-transparent text-[10px] font-bold tracking-wider uppercase text-slate-400 focus:text-white focus:outline-none w-full"
                    />
                    {!pf.essential && (
                      <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/5 text-slate-400 shrink-0">
                        Optional
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={pf.value}
                    onChange={(e) => updatePassportField(pf.id, 'value', e.target.value)}
                    className="w-full bg-transparent text-xs font-medium text-white focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removePassportField(pf.id)}
                  className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 3. CONTACT DETAILS */}
        <section className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Phone size={15} className="text-blue-400" />
              Contact Information
            </div>
            <button
              type="button"
              onClick={() =>
                addItem('contact', { id: `c-${Date.now()}`, icon: 'phone', value: '' })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus size={12} /> Add Contact
            </button>
          </div>

          <div className="space-y-2.5">
            {data.contact.map((c, i) => (
              <div key={c.id} className="flex items-center gap-2.5">
                <select
                  value={c.icon || 'phone'}
                  onChange={(e) => updateArray('contact', i, 'icon', e.target.value)}
                  className="px-2.5 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                  <option value="location">Address</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="globe">Website</option>
                </select>
                <input
                  type="text"
                  value={c.value}
                  onChange={(e) => updateArray('contact', i, 'value', e.target.value)}
                  placeholder="Contact value..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 focus:border-indigo-400 focus:outline-none text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => removeItem('contact', i)}
                  className="p-2 text-slate-500 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 4. TRADE SKILLS (TAG PILLS) & LANGUAGES (CEFR) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Trade Skills */}
          <section className="md:col-span-7 rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Tags size={15} className="text-teal-400" />
                Trade Skills (Tags)
              </div>
              <button
                type="button"
                onClick={() => addSkill('New Skill')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus size={12} /> Add Tag
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(data.skills || []).map((skill, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-1.5 bg-slate-950/80 border border-white/10 rounded-lg px-2.5 py-1.5"
                >
                  <input
                    type="text"
                    value={skill}
                    onChange={(e) => updateSkill(idx, e.target.value)}
                    className="bg-transparent text-xs text-slate-100 focus:outline-none w-32"
                  />
                  <button
                    type="button"
                    onClick={() => removeSkill(idx)}
                    className="text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Languages (CEFR) */}
          <section className="md:col-span-5 rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Languages size={15} className="text-pink-400" />
                Languages (CEFR)
              </div>
              <button
                type="button"
                onClick={() =>
                  addItem('languages', { id: `lang-${Date.now()}`, name: 'Language', level: 'Basic (A2)' })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                <Plus size={12} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {(data.languages || []).map((lang, idx) => (
                <div key={lang.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={lang.name}
                    onChange={(e) => updateArray('languages', idx, 'name', e.target.value)}
                    placeholder="Language"
                    className="w-28 px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-white/10 text-xs font-semibold text-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={lang.level}
                    onChange={(e) => updateArray('languages', idx, 'level', e.target.value)}
                    placeholder="Native (C2)"
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-white/10 text-xs text-slate-300 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem('languages', idx)}
                    className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* 5. KEY OPERATIONAL COMPETENCIES */}
        <section className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Award size={15} className="text-amber-400" />
              Key Operational Competencies
            </div>
            <button
              type="button"
              onClick={() =>
                addItem('competencies', {
                  id: `comp-${Date.now()}`,
                  name: 'New Competency:',
                  description: 'Brief operational capability description',
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus size={12} /> Add Competency
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.competencies.map((comp, i) => (
              <div
                key={comp.id}
                className="p-3 rounded-xl bg-slate-950/80 border border-white/10 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={comp.name}
                    onChange={(e) => updateArray('competencies', i, 'name', e.target.value)}
                    placeholder="Competency title..."
                    className="flex-1 bg-transparent text-xs font-bold text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem('competencies', i)}
                    className="text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <input
                  type="text"
                  value={comp.description}
                  onChange={(e) => updateArray('competencies', i, 'description', e.target.value)}
                  placeholder="Short description..."
                  className="w-full bg-transparent text-xs text-slate-300 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        {/* 6. WORK EXPERIENCE */}
        <section className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Briefcase size={15} className="text-sky-400" />
              Work Experience
            </div>
            <button
              type="button"
              onClick={() =>
                addItem('experience', {
                  id: `exp-${Date.now()}`,
                  title: 'Job Title',
                  company: 'Company Name',
                  location: 'Dhaka, Bangladesh',
                  date: '2024 – Present',
                  bullets: [{ id: `b-${Date.now()}`, text: 'Key responsibility or achievement.' }],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus size={12} /> Add Role
            </button>
          </div>

          <div className="space-y-4">
            {data.experience.map((exp, i) => (
              <div
                key={exp.id}
                className="p-4 rounded-xl bg-slate-950/80 border border-white/10 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={exp.title}
                    onChange={(e) => updateArray('experience', i, 'title', e.target.value)}
                    placeholder="Role Title"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs font-bold text-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => updateArray('experience', i, 'company', e.target.value)}
                    placeholder="Company"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={exp.location || ''}
                    onChange={(e) => updateArray('experience', i, 'location', e.target.value)}
                    placeholder="Location (e.g. Dhaka, Bangladesh)"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-300 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={exp.date}
                      onChange={(e) => updateArray('experience', i, 'date', e.target.value)}
                      placeholder="Start – Finish Date"
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-300 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem('experience', i)}
                      className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 pl-2 border-l border-white/10">
                  {exp.bullets.map((b, bIdx) => (
                    <div key={b.id} className="flex items-center gap-2">
                      <span className="text-slate-500 text-xs">•</span>
                      <input
                        type="text"
                        value={b.text}
                        onChange={(e) => updateBullet(i, bIdx, e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-white/5 focus:border-indigo-400 focus:outline-none text-xs text-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeBullet(i, bIdx)}
                        className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addBullet(i)}
                    className="text-[11px] font-semibold text-indigo-300 hover:text-indigo-200 cursor-pointer"
                  >
                    + Add Bullet
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. EDUCATION */}
        <section className="rounded-2xl bg-slate-900/70 border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <GraduationCap size={15} className="text-purple-400" />
              Education
            </div>
            <button
              type="button"
              onClick={() =>
                addItem('education', {
                  id: `edu-${Date.now()}`,
                  degree: 'Degree / Diploma',
                  school: 'Institution Name',
                  session: 'Session',
                  details: [],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus size={12} /> Add Education
            </button>
          </div>

          <div className="space-y-4">
            {data.education.map((edu, i) => (
              <div
                key={edu.id}
                className="p-4 rounded-xl bg-slate-950/80 border border-white/10 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateArray('education', i, 'degree', e.target.value)}
                    placeholder="Degree / Diploma"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs font-bold text-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) => updateArray('education', i, 'school', e.target.value)}
                    placeholder="Institution"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={edu.session}
                      onChange={(e) => updateArray('education', i, 'session', e.target.value)}
                      placeholder="Year & GPA"
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-slate-300 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem('education', i)}
                      className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {edu.details && edu.details.length > 0 && (
                  <div className="space-y-2 pl-2 border-l border-white/10">
                    {edu.details.map((d, dIdx) => (
                      <div key={d.id} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={d.col1_label}
                          onChange={(e) =>
                            updateEducationDetail(i, dIdx, 'col1_label', e.target.value)
                          }
                          placeholder="Label 1"
                          className="px-2 py-1 rounded bg-slate-900 border border-white/5 text-[11px] font-semibold text-slate-300 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={d.col1_value}
                          onChange={(e) =>
                            updateEducationDetail(i, dIdx, 'col1_value', e.target.value)
                          }
                          placeholder="Value 1"
                          className="px-2 py-1 rounded bg-slate-900 border border-white/5 text-[11px] text-white focus:outline-none"
                        />
                        <input
                          type="text"
                          value={d.col2_label}
                          onChange={(e) =>
                            updateEducationDetail(i, dIdx, 'col2_label', e.target.value)
                          }
                          placeholder="Label 2 (opt)"
                          className="px-2 py-1 rounded bg-slate-900 border border-white/5 text-[11px] font-semibold text-slate-300 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={d.col2_value}
                          onChange={(e) =>
                            updateEducationDetail(i, dIdx, 'col2_value', e.target.value)
                          }
                          placeholder="Value 2 (opt)"
                          className="px-2 py-1 rounded bg-slate-900 border border-white/5 text-[11px] text-white focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => addEducationDetail(i)}
                  className="text-[11px] font-semibold text-purple-300 hover:text-purple-200 cursor-pointer"
                >
                  + Add Academic Detail (Board, Group, Roll No, etc.)
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Photo Resize Modal */}
      {photoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#0F172A] border border-white/15 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <h3 className="text-sm font-bold text-white">Adjust Photo Crop &amp; Actual Size</h3>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4">
              <PhotoStudio compact />
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
