import { GoogleGenerativeAI } from '@google/generative-ai';
import { JOB_CATEGORIES, TARGET_REGIONS } from '../data/jobCategories';

const getGeminiKey = () => import.meta.env.VITE_GEMINI_API_KEY || '';

export const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
  });

const makeId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const stripCodeFences = (text = '') =>
  text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

/**
 * Extracts identity/education from passport & certificates AND generates category-tailored
 * Bangladesh work experience, skills, competencies, CEFR languages, and Travel & Legal metadata
 * modeled directly on the overseas recruitment CV examples.
 */
export async function extractCVFromInputs({
  passportFile = null,
  supportingFiles = [],
  categoryId = '',
  customCategory = '',
  targetRegionId = 'europe',
  quickInputs = {},
  onStage = () => {},
}) {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error(
      'Missing VITE_GEMINI_API_KEY in .env. Add your Gemini API key to enable AI extraction.'
    );
  }

  onStage('Preparing uploaded passport & documents...');
  const parts = [];

  if (passportFile) {
    const dataUrl = await fileToDataUrl(passportFile);
    parts.push({
      inlineData: {
        data: dataUrl.split(',')[1],
        mimeType: passportFile.type || 'image/jpeg',
      },
    });
  }

  for (const file of supportingFiles) {
    const dataUrl = await fileToDataUrl(file);
    parts.push({
      inlineData: {
        data: dataUrl.split(',')[1],
        mimeType: file.type || 'image/jpeg',
      },
    });
  }

  const categoryObj = JOB_CATEGORIES.find((c) => c.id === categoryId);
  const resolvedCategory =
    customCategory?.trim() || categoryObj?.label || quickInputs.jobTitle?.trim() || 'General Worker';
  const regionObj = TARGET_REGIONS.find((r) => r.id === targetRegionId) || TARGET_REGIONS[0];

  const quickSummary = [
    `Selected Job Category: ${resolvedCategory}`,
    categoryObj?.headline && `Recommended Headline Style: ${categoryObj.headline}`,
    categoryObj?.bdCompanies && `Relevant Bangladesh Companies / Sector Context: ${categoryObj.bdCompanies}`,
    categoryObj?.standards && `Key Trade Standards: ${categoryObj.standards}`,
    `Target Market Standards: ${regionObj.label} (${regionObj.hint})`,
    quickInputs.phone && `Phone / WhatsApp: ${quickInputs.phone}`,
    quickInputs.email && `Email: ${quickInputs.email}`,
    quickInputs.notes && `Additional Candidate Notes / Specific Details:\n${quickInputs.notes}`,
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = `
You are an expert International Recruitment CV Writer and Document OCR Specialist preparing overseas work-permit resumes for Bangladeshi candidates.

Analyze the attached document(s) (the first file, if present, is the candidate's PASSPORT copy; any additional files are certificates such as SSC/HSC/Vocational diplomas or experience letters) together with the selected Job Category and candidate inputs below.

Return ONLY valid JSON matching this exact schema:
{
  "personal": {
    "name": "FULL NAME IN UPPERCASE FROM PASSPORT",
    "title": "TWO-PART UPPERCASE HEADLINE e.g. WAREHOUSE WORKER · LOGISTICS & ORDER FULFILLMENT OPERATIVE",
    "summary": "3–4 crisp, recruitment-ready sentences tailored to the category, realistic years of experience, safety/quality standards, and immediate overseas readiness. NEVER start with the candidate's name."
  },
  "contact": [
    { "icon": "phone", "value": "+880 ..." },
    { "icon": "email", "value": "..." },
    { "icon": "location", "value": "Full permanent address from passport, Bangladesh" }
  ],
  "skills": [
    "8 to 9 short punchy trade skill tags (2–4 words each, e.g. 'Order Picking & Packing', 'RF Barcode Scanners', '5S & OSHA Safety', 'Heavy Lifting (up to 30 kg)')"
  ],
  "competencies": [
    { "name": "Operational Competency Title:", "description": "Concrete 1-line description with metrics/standards." },
    { "name": "Physical Stamina & Safety:", "description": "Endurance for 8–12 hour shifts, zero-accident record, and complete PPE compliance." }
  ],
  "languages": [
    { "name": "Bengali", "level": "Native (C2)" },
    { "name": "English", "level": "Workplace (A2)" },
    { "name": "Hindi / Urdu", "level": "Spoken (B1)" }
  ],
  "passportFields": [
    { "key": "passport_status", "label": "PASSPORT STATUS", "value": "Valid (Ready for Overseas)", "essential": true },
    { "key": "nationality", "label": "NATIONALITY", "value": "Bangladeshi", "essential": true },
    { "key": "dob", "label": "DATE OF BIRTH", "value": "DD Mon YYYY (District)", "essential": true },
    { "key": "passport_no", "label": "PASSPORT NO.", "value": "...", "essential": true },
    { "key": "personal_no", "label": "PERSONAL NO.", "value": "...", "essential": true },
    { "key": "issue_date", "label": "ISSUE DATE", "value": "DD Mon YYYY", "essential": true },
    { "key": "expiry_date", "label": "EXPIRY DATE", "value": "DD Mon YYYY", "essential": true },
    { "key": "issuing_authority", "label": "ISSUING AUTHORITY", "value": "DIP/DHAKA", "essential": true },
    { "key": "emergency_contact", "label": "EMERGENCY CONTACT", "value": "Father's Name (Father) · Phone", "essential": true },
    { "key": "father_name", "label": "FATHER'S NAME", "value": "...", "essential": false },
    { "key": "mother_name", "label": "MOTHER'S NAME", "value": "...", "essential": false },
    { "key": "pob", "label": "PLACE OF BIRTH", "value": "...", "essential": false },
    { "key": "gender", "label": "GENDER", "value": "...", "essential": false }
  ],
  "experience": [
    {
      "title": "Senior / Primary Role Title in Category",
      "company": "Realistic Bangladesh Company Name in this Sector",
      "location": "Candidate's Home District & Dhaka, Bangladesh",
      "date": "Mon YYYY – Present",
      "bullets": [
        "4 to 5 concrete, metric-backed action-verb bullets specific to this trade."
      ]
    },
    {
      "title": "Earlier / Junior Role Title in Category",
      "company": "Realistic Local/Regional Bangladesh Company in this Sector",
      "location": "Candidate's Home District, Bangladesh",
      "date": "Mon YYYY – Mon YYYY",
      "bullets": [
        "3 to 4 concrete action-verb bullets showing progression and PPE/safety compliance."
      ]
    }
  ],
  "education": [
    {
      "degree": "Secondary School Certificate (SSC) or Higher Secondary Certificate (HSC) or Diploma",
      "school": "Exact School / College Name from certificate (if uploaded)",
      "session": "Year: YYYY · GPA: X.XX / 5.00",
      "details": [
        { "col1_label": "Board:", "col1_value": "...", "col2_label": "Group:", "col2_value": "..." }
      ]
    }
  ],
  "passportPhotoBox": [ymin, xmin, ymax, xmax]
}

STRICT RULES:
1. PASSPORT & CERTIFICATE ACCURACY: Extract exact Full Name, Date of Birth, Passport No, Personal No (NID), Issue Date, Expiry Date, Issuing Authority, Permanent Address, Father's Name, Mother's Name, and any uploaded Education Certificate (Degree, School, Board, Year, GPA, Group) accurately from the uploaded files.
2. CATEGORY-DRIVEN BANGLADESH WORK EXPERIENCE:
   - If the user uploaded an actual experience letter or typed specific companies/dates in notes, use those exact factual details first.
   - Otherwise, generate 2 realistic progressive roles for the Selected Job Category at realistic Bangladesh companies/enterprises operating in that exact sector, anchored to the candidate's passport home district and/or Dhaka, Bangladesh.
   - CRITICAL AGE-CONSISTENCY RULE: Calculate the candidate's age from their Passport Date of Birth (and certificate graduation year if present). Ensure work start & finish dates (e.g. "Mar 2021 – Present" and "Jan 2018 – Feb 2021") are 100% realistic for their age (never starting work before age 16–18; if young, e.g. born 2005–2008, use a realistic 1–3 year timeline like "2024 – Present" and "2023 – 2024").
   - Write rich, authentic, industry-specific bullets with realistic operational details (equipment, quantities, 5S/PPE/HACCP/COSHH/OSHA safety standards) matching high-end European recruitment CVs.
3. SKILLS, COMPETENCIES & LANGUAGES:
   - Always generate 8–9 concise trade skill tags in "skills".
   - Always generate 2–4 detailed operational blocks in "competencies".
   - Always generate 3 CEFR language rows in "languages" (Bengali Native C2, English Workplace/Hospitality A2, Hindi/Urdu Spoken B1 — adjust if notes mention other languages).
4. PASSPORT FIELDS: Only include entries in "passportFields" where a value is known or extracted (omit empty ones). Include "Passport Status: Valid (Ready for Overseas)" whenever a valid passport is provided. Format Emergency Contact using Father's Name + Phone if available.
5. passportPhotoBox: If a passport image was provided, return the tight bounding box [ymin, xmin, ymax, xmax] (integers 0-1000) around the portrait photo printed on the passport page. Otherwise return null.
6. Return ONLY raw JSON.

CANDIDATE & CATEGORY INPUTS:
${quickSummary}
`;

  onStage(`Generating ${resolvedCategory} CV from passport & documents...`);
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const result = await model.generateContent([prompt, ...parts]);
  const raw = stripCodeFences(result.response.text());

  onStage('Formatting CV sections & Travel/Legal details...');
  const parsed = JSON.parse(raw);

  const contact = (parsed.contact || [])
    .filter((c) => c && c.value && String(c.value).trim())
    .map((c) => ({
      id: makeId('c'),
      icon: c.icon || 'misc',
      value: String(c.value).trim(),
    }));

  const skills = (parsed.skills || [])
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .slice(0, 12);

  const competencies = (parsed.competencies || [])
    .filter((c) => c && (c.name || c.description))
    .slice(0, 6)
    .map((c) => ({
      id: makeId('comp'),
      name: String(c.name || '').trim(),
      description: String(c.description || '').trim(),
    }));

  const languages = (parsed.languages || [])
    .filter((l) => l && l.name)
    .map((l) => ({
      id: makeId('lang'),
      name: String(l.name).trim(),
      level: String(l.level || '').trim(),
    }));

  const passportFields = (parsed.passportFields || [])
    .filter((pf) => pf && pf.value && String(pf.value).trim())
    .map((pf) => ({
      id: makeId('pd'),
      key: pf.key || pf.label?.toLowerCase().replace(/\s+/g, '_') || makeId('k'),
      label: String(pf.label || 'DETAIL').trim().toUpperCase(),
      value: String(pf.value).trim(),
      essential: Boolean(pf.essential),
      enabled: Boolean(pf.essential),
    }));

  const experience = (parsed.experience || []).map((exp) => ({
    id: makeId('exp'),
    title: String(exp.title || '').trim(),
    company: String(exp.company || '').trim(),
    location: String(exp.location || '').trim(),
    date: String(exp.date || '').trim(),
    bullets: (exp.bullets || []).map((b) => ({
      id: makeId('b'),
      text: typeof b === 'string' ? b.trim() : String(b?.text || '').trim(),
    })),
  }));

  const education = (parsed.education || []).map((edu) => ({
    id: makeId('edu'),
    degree: String(edu.degree || '').trim(),
    school: String(edu.school || '').trim(),
    session: String(edu.session || '').trim(),
    details: (edu.details || []).map((d) => ({
      id: makeId('d'),
      col1_label: String(d.col1_label || '').trim(),
      col1_value: String(d.col1_value || '').trim(),
      col2_label: String(d.col2_label || '').trim(),
      col2_value: String(d.col2_value || '').trim(),
    })),
  }));

  const passportPhotoBox =
    Array.isArray(parsed.passportPhotoBox) && parsed.passportPhotoBox.length === 4
      ? parsed.passportPhotoBox.map(Number)
      : null;

  return {
    personal: {
      name: String(parsed.personal?.name || '').trim(),
      title: String(parsed.personal?.title || categoryObj?.headline || resolvedCategory).trim(),
      summary: String(parsed.personal?.summary || '').trim(),
    },
    contact,
    skills,
    competencies,
    languages,
    passportFields,
    experience,
    education,
    passportPhotoBox,
  };
}

/**
 * Detects the head-and-shoulders / face bounding box [ymin, xmin, ymax, xmax] (0-1000)
 * in a standalone uploaded portrait photo for smart auto-cropping.
 */
export async function detectPortraitBox(imageDataUrl) {
  const apiKey = getGeminiKey();
  if (!apiKey || !imageDataUrl) return null;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: 'application/json' },
    });

    const base64 = imageDataUrl.split(',')[1];
    const mimeMatch = imageDataUrl.match(/^data:([^;]+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    const prompt = `Detect the primary person's head and upper shoulders in this photo for a professional passport/CV portrait crop. Return ONLY JSON: {"found": true, "box_2d": [ymin, xmin, ymax, xmax]} with integers 0 to 1000. If no person is visible, return {"found": false, "box_2d": null}.`;

    const res = await model.generateContent([
      prompt,
      { inlineData: { data: base64, mimeType } },
    ]);
    const parsed = JSON.parse(stripCodeFences(res.response.text()));
    if (parsed?.found && Array.isArray(parsed.box_2d) && parsed.box_2d.length === 4) {
      return parsed.box_2d.map(Number);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Polishes/rewrites the professional summary using Gemini based on current CV data.
 */
export async function polishSummaryWithAI(cvData) {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error('Missing VITE_GEMINI_API_KEY in .env.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const context = `
Job Title: ${cvData.personal?.title || 'Professional'}
Current Summary: ${cvData.personal?.summary || ''}
Skills: ${(cvData.skills || []).join(', ')}
Competencies: ${(cvData.competencies || []).map((c) => `${c.name} ${c.description}`).join('; ')}
Experience: ${(cvData.experience || []).map((e) => `${e.title} at ${e.company} (${e.date})`).join('; ')}
Education: ${(cvData.education || []).map((e) => `${e.degree} - ${e.school}`).join('; ')}
`;

  const prompt = `Rewrite and elevate this candidate's Professional Summary into a crisp, confident, ATS-friendly 3-sentence paragraph suitable for an international recruitment CV.
Rules:
- NEVER start with or mention the candidate's name.
- Do not invent any companies, degrees, or years of experience not present in the context.
- Return ONLY the summary paragraph text, no quotes or markdown.

Context:
${context}`;

  const res = await model.generateContent(prompt);
  return res.response.text().trim().replace(/^["']|["']$/g, '');
}
