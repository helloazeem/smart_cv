import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Camera } from 'lucide-react';
import { initialCVData } from '../data/initialData';

const STORAGE_KEY = 'smart_cv_draft_v1';

const buildInitialPassportFields = (personalDetails = []) =>
  personalDetails.map((pd) => ({
    id: pd.id,
    key: pd.label.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    label: pd.label,
    value: pd.value,
    essential: true,
    enabled: true,
  }));

const loadSavedDraft = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data && parsed.data.personal) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
};

const CVContext = createContext();

export const useCV = () => useContext(CVContext);

export const CVProvider = ({ children }) => {
  const saved = loadSavedDraft();

  const [data, setData] = useState(saved?.data || initialCVData);
  const [passportFields, setPassportFields] = useState(
    saved?.passportFields || buildInitialPassportFields(initialCVData.personalDetails)
  );
  const [activeTemplateIndex, setActiveTemplateIndex] = useState(
    typeof saved?.activeTemplateIndex === 'number' ? saved.activeTemplateIndex : 0
  );
  const [lastSavedAt, setLastSavedAt] = useState(saved?.savedAt || null);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      const payload = {
        data,
        passportFields,
        activeTemplateIndex,
        savedAt: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setLastSavedAt(payload.savedAt);
    } catch {
      // Ignore quota errors gracefully
    }
  }, [data, passportFields, activeTemplateIndex]);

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

  /**
   * Toggles a passport/personal field on or off on the CV without losing its extracted value.
   */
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

  /**
   * Hydrates CV state atomically from an AI extraction result.
   */
  const applyExtractionResult = (result, overridePhotoUrl = null) => {
    const nextPassportFields = result.passportFields || [];
    const enabledPersonalDetails = nextPassportFields
      .filter((pf) => pf.enabled)
      .map(({ id, label, value }) => ({ id, label, value }));

    setPassportFields(nextPassportFields);
    setData((prev) => ({
      personal: {
        name: result.personal?.name || prev.personal.name,
        title: result.personal?.title || prev.personal.title,
        summary: result.personal?.summary || prev.personal.summary,
        photoUrl: overridePhotoUrl || prev.personal.photoUrl,
      },
      contact: result.contact?.length ? result.contact : prev.contact,
      competencies: result.competencies?.length ? result.competencies : prev.competencies,
      personalDetails: enabledPersonalDetails,
      experience: result.experience || [],
      education: result.education || [],
    }));
  };

  const resetToSample = () => {
    setData(initialCVData);
    setPassportFields(buildInitialPassportFields(initialCVData.personalDetails));
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <CVContext.Provider
      value={{
        data,
        setData,
        passportFields,
        activeTemplateIndex,
        setActiveTemplateIndex,
        lastSavedAt,
        updatePersonal,
        updateArray,
        addItem,
        removeItem,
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
  const Tag = tagName;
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
  const { data, updatePersonal } = useCV();
  const fileInputRef = useRef(null);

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
      <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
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
