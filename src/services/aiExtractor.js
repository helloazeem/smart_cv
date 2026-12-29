import { GoogleGenerativeAI } from '@google/generative-ai';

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
 * Extracts structured CV data + passport fields + passport portrait bounding box
 * from uploaded passport, supporting documents, and quick user inputs.
 */
export async function extractCVFromInputs({
  passportFile = null,
  supportingFiles = [],
  quickInputs = {},
  onStage = () => {},
}) {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error(
      'Missing VITE_GEMINI_API_KEY in .env. Add your Gemini API key to enable AI extraction.'
    );
  }

  onStage('Preparing uploaded documents...');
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

  const quickSummary = [
    quickInputs.jobTitle && `Target Job Title: ${quickInputs.jobTitle}`,
    quickInputs.phone && `Phone: ${quickInputs.phone}`,
    quickInputs.email && `Email: ${quickInputs.email}`,
    quickInputs.address && `Address: ${quickInputs.address}`,
    quickInputs.notes && `Additional Notes / Experience / Education:\n${quickInputs.notes}`,
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = `
You are an expert HR resume writer and document OCR specialist.
Analyze the attached document(s) (the first image, if present, is the candidate's PASSPORT copy; any additional files are supporting documents such as diplomas, certificates, experience letters, or an old CV) together with the candidate's quick inputs below.

Return ONLY valid JSON matching this exact schema:
{
  "personal": {
    "name": "FULL NAME IN CLEAN TITLE OR UPPER CASE",
    "title": "Target or Current Job Title",
    "summary": "Polished 2-4 sentence executive professional summary. NEVER start with the candidate's name."
  },
  "contact": [
    { "icon": "phone", "value": "..." },
    { "icon": "email", "value": "..." },
    { "icon": "location", "value": "..." }
  ],
  "competencies": [
    { "name": "Competency Name:", "description": "Concise 1-line capability description." }
  ],
  "passportFields": [
    { "key": "father_name", "label": "FATHER'S NAME", "value": "...", "essential": true },
    { "key": "mother_name", "label": "MOTHER'S NAME", "value": "...", "essential": true },
    { "key": "dob", "label": "DATE OF BIRTH", "value": "...", "essential": true },
    { "key": "pob", "label": "PLACE OF BIRTH", "value": "...", "essential": true },
    { "key": "passport_no", "label": "PASSPORT NO.", "value": "...", "essential": true },
    { "key": "nationality", "label": "NATIONALITY", "value": "...", "essential": false },
    { "key": "gender", "label": "GENDER", "value": "...", "essential": false },
    { "key": "issue_date", "label": "PASSPORT ISSUE DATE", "value": "...", "essential": false },
    { "key": "expiry_date", "label": "PASSPORT EXPIRY DATE", "value": "...", "essential": false }
  ],
  "experience": [
    {
      "title": "Job Title",
      "company": "Company / Organization",
      "date": "Mon YYYY – Mon YYYY",
      "bullets": ["Strong action-verb bullet point..."]
    }
  ],
  "education": [
    {
      "degree": "Degree / Diploma Name",
      "school": "Institution Name",
      "session": "Session or Year",
      "details": [
        { "col1_label": "Grade:", "col1_value": "...", "col2_label": "Roll No:", "col2_value": "..." }
      ]
    }
  ],
  "passportPhotoBox": [ymin, xmin, ymax, xmax]
}

STRICT RULES:
1. Factual accuracy: Extract exact names, passport numbers, dates, companies, schools, and grades from the documents/inputs. NEVER invent fake employers, fake degrees, or fake dates.
2. AI Enrichment:
   - Write a polished, professional summary tailored to the candidate's job title and background. NEVER begin with the candidate's name.
   - Provide 3 to 4 strong Core Competencies relevant to their role and documents.
   - If work experience is present in documents or notes, write crisp, impact-oriented action-verb bullet points. If no work experience is provided at all, return an empty experience array [].
3. Passport Fields: Only include entries in "passportFields" where a value was actually found (omit empty ones). Keep "essential": true ONLY for father_name, mother_name, dob, pob, passport_no; set "essential": false for nationality, gender, issue_date, expiry_date.
4. Contact: Merge quick inputs (phone, email, address) with any address/contact found on the passport or documents. Avoid duplicates.
5. passportPhotoBox: If a passport image was provided, return the tight bounding box [ymin, xmin, ymax, xmax] (integers 0-1000) around the portrait photo printed on the passport page. Otherwise return null.
6. Return ONLY raw JSON.

${quickSummary ? `CANDIDATE QUICK INPUTS:\n${quickSummary}` : 'No additional quick text inputs provided.'}
`;

  onStage('Extracting passport & document data with Gemini AI...');
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const result = await model.generateContent([prompt, ...parts]);
  const raw = stripCodeFences(result.response.text());

  onStage('Formatting structured CV profile...');
  const parsed = JSON.parse(raw);

  // Normalize IDs & shape
  const contact = (parsed.contact || [])
    .filter((c) => c && c.value && String(c.value).trim())
    .map((c) => ({
      id: makeId('c'),
      icon: c.icon || 'misc',
      value: String(c.value).trim(),
    }));

  const competencies = (parsed.competencies || [])
    .filter((c) => c && (c.name || c.description))
    .slice(0, 6)
    .map((c) => ({
      id: makeId('comp'),
      name: String(c.name || '').trim(),
      description: String(c.description || '').trim(),
    }));

  const passportFields = (parsed.passportFields || [])
    .filter((pf) => pf && pf.value && String(pf.value).trim())
    .map((pf) => ({
      id: makeId('pd'),
      key: pf.key || pf.label?.toLowerCase().replace(/\s+/g, '_') || makeId('k'),
      label: String(pf.label || 'DETAIL').trim().toUpperCase(),
      value: String(pf.value).trim(),
      essential: Boolean(pf.essential),
      enabled: Boolean(pf.essential), // Essential fields enabled by default; optional toggled off
    }));

  const experience = (parsed.experience || []).map((exp) => ({
    id: makeId('exp'),
    title: String(exp.title || '').trim(),
    company: String(exp.company || '').trim(),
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
      title: String(parsed.personal?.title || quickInputs.jobTitle || '').trim(),
      summary: String(parsed.personal?.summary || '').trim(),
    },
    contact,
    competencies,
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
Competencies: ${(cvData.competencies || []).map((c) => `${c.name} ${c.description}`).join('; ')}
Experience: ${(cvData.experience || []).map((e) => `${e.title} at ${e.company} (${e.date})`).join('; ')}
Education: ${(cvData.education || []).map((e) => `${e.degree} - ${e.school}`).join('; ')}
`;

  const prompt = `Rewrite and elevate this candidate's Professional Summary into a crisp, confident, ATS-friendly 3-sentence paragraph suitable for a modern executive CV.
Rules:
- NEVER start with or mention the candidate's name.
- Do not invent any companies, degrees, or years of experience not present in the context.
- Return ONLY the summary paragraph text, no quotes or markdown.

Context:
${context}`;

  const res = await model.generateContent(prompt);
  return res.response.text().trim().replace(/^["']|["']$/g, '');
}
