import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Camera } from 'lucide-react';
import { initialCVData } from '../data/initialData';
import {
  listSavedCVs,
  saveCV,
  deleteSavedCV,
  deleteMultipleCVs,
} from '../services/cvDatabase';

const STORAGE_KEY = 'smart_cv_draft_v2';

const buildInitialPassportFields = (personalDetails = []) =>
  personalDetails.map((pd) => ({
    id: pd.id,
    key: pd.label.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    label: pd.label,
    value: pd.value,
    essential: true,
    enabled: true,
  }));

const normalizeData = (raw) => ({
  ...initialCVData,
  ...raw,
  personal: { ...initialCVData.personal, ...(raw?.personal || {}) },
  skills: Array.isArray(raw?.skills) ? raw.skills : initialCVData.skills,
  languages: Array.isArray(raw?.languages) ? raw.languages : initialCVData.languages,
  contact: Array.isArray(raw?.contact) ? raw.contact : initialCVData.contact,
  competencies: Array.isArray(raw?.competencies) ? raw.competencies : initialCVData.competencies,
  personalDetails: Array.isArray(raw?.personalDetails)
    ? raw.personalDetails
    : initialCVData.personalDetails,
  experience: Array.isArray(raw?.experience) ? raw.experience : initialCVData.experience,
  education: Array.isArray(raw?.education) ? raw.education : initialCVData.education,
});

const extractPassportNo = (passportFields = [], personalDetails = []) => {
  const fromPool = passportFields.find((pf) =>
    (pf.label || '').toLowerCase().includes('passport no')
  );
  if (fromPool?.value) return fromPool.value;
  const fromDetails = personalDetails.find((pd) =>
    (pd.label || '').toLowerCase().includes('passport no')
  );
  return fromDetails?.value || '';
};

const loadSavedDraft = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('smart_cv_draft_v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data && parsed.data.personal) {
      return {
        ...parsed,
        data: normalizeData(parsed.data),
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
};

const noop = () => {};

const CVContext = createContext();

export const useCV = () => useContext(CVContext);

/**
 * Isolated read-only provider for live scaled Template Side Previews & Offscreen PDF Exporting.
 */
export const StaticCVProvider = ({ data, fitMode = 'auto-1page', onPageStats = noop, children }) => {
  const normalized = normalizeData(data || initialCVData);
  const value = {
    data: normalized,
    isStatic: true,
    fitMode,
    setPageStats: onPageStats,
    updatePersonal: noop,
    updateArray: noop,
    addItem: noop,
    removeItem: noop,
    addSkill: noop,
    updateSkill: noop,
    removeSkill: noop,
    updateBullet: noop,
    addBullet: noop,
    removeBullet: noop,
    updateEducationDetail: noop,
    addEducationDetail: noop,
  };
  return <CVContext.Provider value={value}>{children}</CVContext.Provider>;
};

export const CVProvider = ({ children }) => {
  const saved = loadSavedDraft();

  const [data, setData] = useState(saved?.data || initialCVData);
  const [passportFields, setPassportFields] = useState(
    saved?.passportFields || buildInitialPassportFields(initialCVData.personalDetails)
  );
  const [activeTemplateIndex, setActiveTemplateIndex] = useState(
    typeof saved?.activeTemplateIndex === 'number' ? saved.activeTemplateIndex : 0
  );
  const [fitMode, setFitMode] = useState(saved?.fitMode || 'auto-1page');
  const [pageStats, setPageStats] = useState({
    pageCount: 1,
    appliedScale: 1,
    autoSwitchedToMulti: false,
  });
  const [lastSavedAt, setLastSavedAt] = useState(saved?.savedAt || null);

  // Saved CVs Library (IndexedDB)
  const [savedCVs, setSavedCVs] = useState([]);
  const [activeSavedCvId, setActiveSavedCvId] = useState(saved?.activeSavedCvId || null);

  const refreshSavedCVs = useCallback(async () => {
    try {
      const list = await listSavedCVs();
      setSavedCVs(list);
    } catch {
      // Ignore IDB errors
    }
  }, []);

  useEffect(() => {
    refreshSavedCVs();
  }, [refreshSavedCVs]);

  // Auto-save active draft to localStorage
  useEffect(() => {
    try {
      const payload = {
        data,
        passportFields,
        activeTemplateIndex,
        fitMode,
        activeSavedCvId,
        savedAt: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setLastSavedAt(payload.savedAt);
    } catch {
      // Ignore quota errors gracefully
    }
  }, [data, passportFields, activeTemplateIndex, fitMode, activeSavedCvId]);

  // If editing an existing Saved CV from the library, auto-sync edits back to IndexedDB (debounced)
  useEffect(() => {
    if (!activeSavedCvId) return;
    const timer = setTimeout(async () => {
      try {
        const existing = savedCVs.find((c) => c.id === activeSavedCvId);
        await saveCV({
          id: activeSavedCvId,
          createdAt: existing?.createdAt || Date.now(),
          candidateName: data.personal?.name || 'Untitled Candidate',
          jobTitle: data.personal?.title || '',
          categoryLabel: existing?.categoryLabel || (data.personal?.title || '').split('·')[0].trim(),
          passportNo: extractPassportNo(passportFields, data.personalDetails),
          templateIndex: activeTemplateIndex,
          fitMode,
          data,
          passportFields,
        });
        refreshSavedCVs();
      } catch {
        // Ignore IDB write error
      }
    }, 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, passportFields, activeTemplateIndex, fitMode, activeSavedCvId]);

  const saveCurrentToLibrary = async (categoryLabel = '') => {
    const existing = activeSavedCvId ? savedCVs.find((c) => c.id === activeSavedCvId) : null;
    const record = await saveCV({
      id: activeSavedCvId || undefined,
      createdAt: existing?.createdAt || Date.now(),
      candidateName: data.personal?.name || 'Untitled Candidate',
      jobTitle: data.personal?.title || '',
      categoryLabel: categoryLabel || existing?.categoryLabel || (data.personal?.title || '').split('·')[0].trim(),
      passportNo: extractPassportNo(passportFields, data.personalDetails),
      templateIndex: activeTemplateIndex,
      fitMode,
      data,
      passportFields,
    });
    setActiveSavedCvId(record.id);
    await refreshSavedCVs();
    return record;
  };

  const saveBulkCVRecord = async ({
    cvData,
    cvPassportFields,
    templateIndex = 0,
    cvFitMode = 'auto-1page',
    categoryLabel = '',
  }) => {
    const record = await saveCV({
      candidateName: cvData.personal?.name || 'Untitled Candidate',
      jobTitle: cvData.personal?.title || '',
      categoryLabel: categoryLabel || (cvData.personal?.title || '').split('·')[0].trim(),
      passportNo: extractPassportNo(cvPassportFields, cvData.personalDetails),
      templateIndex,
      fitMode: cvFitMode,
      data: normalizeData(cvData),
      passportFields: cvPassportFields || [],
    });
    await refreshSavedCVs();
    return record;
  };

  const loadSavedCVForEditing = (record) => {
    if (!record) return;
    setActiveSavedCvId(record.id);
    setData(normalizeData(record.data));
    setPassportFields(
      record.passportFields?.length
        ? record.passportFields
        : buildInitialPassportFields(record.data?.personalDetails || [])
    );
    if (typeof record.templateIndex === 'number') {
      setActiveTemplateIndex(record.templateIndex);
    }
    if (record.fitMode) {
      setFitMode(record.fitMode);
    }
  };

  const updateSavedCVTemplate = async (id, newTemplateIndex) => {
    const target = savedCVs.find((c) => c.id === id);
    if (!target) return;
    await saveCV({ ...target, templateIndex: newTemplateIndex });
    if (activeSavedCvId === id) {
      setActiveTemplateIndex(newTemplateIndex);
    }
    await refreshSavedCVs();
  };

  const deleteSavedCVById = async (id) => {
    await deleteSavedCV(id);
    if (activeSavedCvId === id) {
      setActiveSavedCvId(null);
    }
    await refreshSavedCVs();
  };

  const deleteSavedCVsByIds = async (ids) => {
    await deleteMultipleCVs(ids);
    if (ids.includes(activeSavedCvId)) {
      setActiveSavedCvId(null);
    }
    await refreshSavedCVs();
  };

  const startNewCV = () => {
    setActiveSavedCvId(null);
  };

  const updatePersonal = (field, val) =>
    setData((prev) => ({ ...prev, personal: { ...prev.personal, [field]: val } }));

  const updateArray = (arrayName, index, field, val) => {
    setData((prev) => {
      const newArray = prev[arrayName].map((item, i) =>
        i === index ? { ...item, [field]: val } : item
      );
      return { ...prev, [arrayName]: newArray };
    });
  };

  const addItem = (arrayName, newItem) => {
    setData((prev) => ({ ...prev, [arrayName]: [...prev[arrayName], newItem] }));
  };

  const removeItem = (arrayName, index) => {
    setData((prev) => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((_, i) => i !== index),
    }));
  };

  const addSkill = (skill = 'New Skill') => {
    setData((prev) => ({ ...prev, skills: [...(prev.skills || []), skill] }));
  };

  const updateSkill = (index, val) => {
    setData((prev) => ({
      ...prev,
      skills: (prev.skills || []).map((s, i) => (i === index ? val : s)),
    }));
  };

  const removeSkill = (index) => {
    setData((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((_, i) => i !== index),
    }));
  };

  const updateBullet = (expIndex, bulletIndex, val) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) =>
        i === expIndex
          ? {
              ...exp,
              bullets: exp.bullets.map((b, bIdx) =>
                bIdx === bulletIndex ? { ...b, text: val } : b
              ),
            }
          : exp
      ),
    }));
  };

  const addBullet = (expIndex) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) =>
        i === expIndex
          ? {
              ...exp,
              bullets: [
                ...exp.bullets,
                {
                  id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  text: 'New achievement or responsibility...',
                },
              ],
            }
          : exp
      ),
    }));
  };

  const removeBullet = (expIndex, bulletIndex) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) =>
        i === expIndex
          ? { ...exp, bullets: exp.bullets.filter((_, bIdx) => bIdx !== bulletIndex) }
          : exp
      ),
    }));
  };

  const updateEducationDetail = (eduIndex, detailIndex, field, val) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.map((edu, i) =>
        i === eduIndex
          ? {
              ...edu,
              details: (edu.details || []).map((d, dIdx) =>
                dIdx === detailIndex ? { ...d, [field]: val } : d
              ),
            }
          : edu
      ),
    }));
  };

  const addEducationDetail = (eduIndex) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.map((edu, i) =>
        i === eduIndex
          ? {
              ...edu,
              details: [
                ...(edu.details || []),
                {
                  id: `d-${Date.now()}`,
                  col1_label: 'Detail:',
                  col1_value: 'Value',
                  col2_label: '',
                  col2_value: '',
                },
              ],
            }
          : edu
      ),
    }));
  };

  const togglePassportField = (fieldId) => {
    setPassportFields((prev) => {
      const updated = prev.map((pf) =>
        pf.id === fieldId ? { ...pf, enabled: !pf.enabled } : pf
      );
      const enabledList = updated
        .filter((pf) => pf.enabled)
        .map(({ id, label, value }) => ({ id, label, value }));
      setData((d) => ({ ...d, personalDetails: enabledList }));
      return updated;
    });
  };

  const updatePassportField = (fieldId, key, val) => {
    setPassportFields((prev) => {
      const updated = prev.map((pf) =>
        pf.id === fieldId ? { ...pf, [key]: val } : pf
      );
      const enabledList = updated
        .filter((pf) => pf.enabled)
        .map(({ id, label, value }) => ({ id, label, value }));
      setData((d) => ({ ...d, personalDetails: enabledList }));
      return updated;
    });
  };

  const addPassportField = (label = 'CUSTOM DETAIL', value = 'Value') => {
    const newField = {
      id: `pd-${Date.now()}`,
      key: `custom_${Date.now()}`,
      label,
      value,
      essential: true,
      enabled: true,
    };
    setPassportFields((prev) => {
      const updated = [...prev, newField];
      const enabledList = updated
        .filter((pf) => pf.enabled)
        .map(({ id, label: l, value: v }) => ({ id, label: l, value: v }));
      setData((d) => ({ ...d, personalDetails: enabledList }));
      return updated;
    });
  };

  const removePassportField = (fieldId) => {
    setPassportFields((prev) => {
      const updated = prev.filter((pf) => pf.id !== fieldId);
      const enabledList = updated
        .filter((pf) => pf.enabled)
        .map(({ id, label, value }) => ({ id, label, value }));
      setData((d) => ({ ...d, personalDetails: enabledList }));
      return updated;
    });
  };

  const applyExtractionResult = async (result, overridePhotoUrl = null, categoryLabel = '') => {
    const nextPassportFields = result.passportFields || [];
    const enabledPersonalDetails = nextPassportFields
      .filter((pf) => pf.enabled)
      .map(({ id, label, value }) => ({ id, label, value }));

    const nextData = {
      personal: {
        name: result.personal?.name || data.personal.name,
        title: result.personal?.title || data.personal.title,
        summary: result.personal?.summary || data.personal.summary,
        photoUrl: overridePhotoUrl || data.personal.photoUrl,
      },
      contact: result.contact?.length ? result.contact : data.contact,
      skills: result.skills?.length ? result.skills : data.skills,
      competencies: result.competencies?.length ? result.competencies : data.competencies,
      languages: result.languages?.length ? result.languages : data.languages,
      personalDetails: enabledPersonalDetails,
      experience: result.experience || [],
      education: result.education || [],
    };

    setPassportFields(nextPassportFields);
    setData(nextData);

    // Automatically save every newly generated CV into the IndexedDB library
    try {
      const record = await saveCV({
        candidateName: nextData.personal.name || 'Untitled Candidate',
        jobTitle: nextData.personal.title || '',
        categoryLabel: categoryLabel || (nextData.personal.title || '').split('·')[0].trim(),
        passportNo: extractPassportNo(nextPassportFields, enabledPersonalDetails),
        templateIndex: activeTemplateIndex,
        fitMode,
        data: nextData,
        passportFields: nextPassportFields,
      });
      setActiveSavedCvId(record.id);
      await refreshSavedCVs();
    } catch {
      // Non-fatal
    }
  };

  const resetToSample = () => {
    setActiveSavedCvId(null);
    setData(initialCVData);
    setPassportFields(buildInitialPassportFields(initialCVData.personalDetails));
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('smart_cv_draft_v1');
  };

  return (
    <CVContext.Provider
      value={{
        data,
        isStatic: false,
        setData,
        passportFields,
        activeTemplateIndex,
        setActiveTemplateIndex,
        fitMode,
        setFitMode,
        pageStats,
        setPageStats,
        lastSavedAt,
        savedCVs,
        activeSavedCvId,
        refreshSavedCVs,
        saveCurrentToLibrary,
        saveBulkCVRecord,
        loadSavedCVForEditing,
        updateSavedCVTemplate,
        deleteSavedCVById,
        deleteSavedCVsByIds,
        startNewCV,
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
        applyExtractionResult,
        resetToSample,
      }}
    >
      {children}
    </CVContext.Provider>
  );
};

export const EditableText = ({ value, onChange, className = '', tagName = 'div' }) => {
  const { isStatic } = useCV();
  const Tag = tagName;

  if (isStatic) {
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <Tag
      className={`outline-none hover:bg-current/[0.05] focus:bg-current/[0.08] focus:ring-1 focus:ring-current/30 rounded-[3px] px-0.5 -mx-0.5 transition-colors print:bg-transparent print:ring-0 ${className}`}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => {
        const next = e.currentTarget.innerText;
        if (next !== value) {
          onChange(next);
        }
      }}
    >
      {value}
    </Tag>
  );
};

export const PhotoUpload = ({ className = '' }) => {
  const { data, isStatic, updatePersonal } = useCV();
  const fileInputRef = useRef(null);

  if (isStatic) {
    return (
      <div className={`relative overflow-hidden shrink-0 ${className}`}>
        <img
          src={data.personal.photoUrl}
          alt="Profile"
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => updatePersonal('photoUrl', reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className={`relative group cursor-pointer overflow-hidden shrink-0 ${className}`}
      onClick={() => fileInputRef.current?.click()}
      title="Click to change photo"
    >
      <img
        src={data.personal.photoUrl}
        alt="Profile"
        className="w-full h-full object-cover object-top"
      />
      <div
        data-export-ignore="true"
        className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:hidden"
      >
        <Camera size={16} className="text-white" />
        <span className="text-white text-[10px] font-semibold tracking-wide">Change</span>
      </div>
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleImageChange}
        className="hidden"
      />
    </div>
  );
};
