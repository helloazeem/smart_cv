const PASSPORT_RE = /\b(passport|pass|pp)\b|passport/i;
const PHOTO_RE = /\b(photo|pic|picture|portrait|face|dp|headshot|img)\b|photo/i;
const CERT_RE =
  /\b(ssc|hsc|cert|certificate|diploma|marksheet|transcript|exp|experience|cv|resume|nid|license|training)\b/i;

export function classifyFileRole(file) {
  const name = file.name || '';
  if (PASSPORT_RE.test(name)) return 'passport';
  if (CERT_RE.test(name)) return 'certificate';
  if (PHOTO_RE.test(name)) return 'photo';
  if (file.type === 'application/pdf') return 'certificate';
  return 'unknown';
}

function extractGroupKeyAndLabel(fileName) {
  const base = fileName.replace(/\.[^.]+$/, '').trim();

  // 1. Check for leading number prefix (e.g. "01 Md Jony Sheikh Passport")
  const numMatch = base.match(/^(\d{1,3})[\s._-]+(.*)$/);
  if (numMatch) {
    const num = numMatch[1].padStart(2, '0');
    const rest = numMatch[2]
      .replace(PASSPORT_RE, '')
      .replace(PHOTO_RE, '')
      .replace(CERT_RE, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      key: `num-${num}`,
      label: rest ? `${num} · ${rest}` : `Candidate ${num}`,
    };
  }

  // 2. Otherwise strip role keywords and group by normalized candidate name stem
  const cleaned = base
    .replace(PASSPORT_RE, '')
    .replace(PHOTO_RE, '')
    .replace(CERT_RE, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const stem = (cleaned || base).toLowerCase();
  return {
    key: `name-${stem}`,
    label: cleaned || base,
  };
}

export function createEmptyBulkRow(index = 1) {
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: `Candidate ${String(index).padStart(2, '0')}`,
    passportFile: null,
    passportPreviewUrl: null,
    photoFile: null,
    photoPreviewUrl: null,
    supportingFiles: [],
    categoryId: '', // empty = inherit batch default
    customCategory: '',
    templateIndex: null, // null = inherit batch default or auto-rotate
    status: 'ready', // 'ready' | 'processing' | 'done' | 'error'
    stageText: '',
    error: '',
    savedCvId: null,
  };
}

/**
 * Groups an array of uploaded files into candidate rows by filename prefix/stem
 * and auto-assigns Passport, Photo, and Supporting Certificates.
 */
export function groupFilesIntoBulkRows(files = [], existingRows = []) {
  const groups = new Map();

  for (const file of files) {
    const { key, label } = extractGroupKeyAndLabel(file.name);
    if (!groups.has(key)) {
      groups.set(key, {
        ...createEmptyBulkRow(existingRows.length + groups.size + 1),
        label,
      });
    }
    const row = groups.get(key);
    const role = classifyFileRole(file);

    if (role === 'passport' && !row.passportFile) {
      row.passportFile = file;
      if (file.type.startsWith('image/')) {
        row.passportPreviewUrl = URL.createObjectURL(file);
      }
    } else if (role === 'photo' && !row.photoFile && file.type.startsWith('image/')) {
      row.photoFile = file;
      row.photoPreviewUrl = URL.createObjectURL(file);
    } else if (role === 'certificate') {
      row.supportingFiles.push(file);
    } else if (!row.passportFile) {
      row.passportFile = file;
      if (file.type.startsWith('image/')) {
        row.passportPreviewUrl = URL.createObjectURL(file);
      }
    } else if (!row.photoFile && file.type.startsWith('image/')) {
      row.photoFile = file;
      row.photoPreviewUrl = URL.createObjectURL(file);
    } else {
      row.supportingFiles.push(file);
    }
  }

  return [...existingRows, ...Array.from(groups.values())];
}
