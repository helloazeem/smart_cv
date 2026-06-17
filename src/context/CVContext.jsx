import React, { createContext, useContext, useState, useRef } from 'react';
import { initialCVData } from '../data/initialData';

const CVContext = createContext();

export const useCV = () => useContext(CVContext);

export const CVProvider = ({ children }) => {
  const [data, setData] = useState(initialCVData);

  const updatePersonal = (field, val) => setData(prev => ({ ...prev, personal: { ...prev.personal, [field]: val } }));
  
  const updateArray = (arrayName, index, field, val) => {
    setData(prev => {
      const newArray = [...prev[arrayName]];
      newArray[index] = { ...newArray[index], [field]: val };
      return { ...prev, [arrayName]: newArray };
    });
  };

  const addItem = (arrayName, newItem) => {
    setData(prev => ({ ...prev, [arrayName]: [...prev[arrayName], newItem] }));
  };

  const updateBullet = (expIndex, bulletIndex, val) => {
    setData(prev => {
      const newExp = [...prev.experience];
      newExp[expIndex].bullets[bulletIndex].text = val;
      return { ...prev, experience: newExp };
    });
  };

  const addBullet = (expIndex) => {
    setData(prev => {
      const newExp = [...prev.experience];
      newExp[expIndex].bullets.push({ id: Date.now().toString(), text: "New bullet point..." });
      return { ...prev, experience: newExp };
    });
  };

  return (
    <CVContext.Provider value={{ data, setData, updatePersonal, updateArray, addItem, updateBullet, addBullet }}>
      {children}
    </CVContext.Provider>
  );
};

export const EditableText = ({ value, onChange, className, tagName = 'div' }) => {
  const Tag = tagName;
  return (
    <Tag 
      className={`outline-none focus:bg-blue-50/10 hover:bg-blue-50/5 focus:ring-1 ring-blue-400/50 rounded px-1 -mx-1 transition-all ${className}`}
      contentEditable 
      suppressContentEditableWarning
      onBlur={(e) => {
        if (e.currentTarget.innerText !== value) {
          onChange(e.currentTarget.innerText);
        }
      }}
    >
      {value}
    </Tag>
  );
};

export const PhotoUpload = ({ className }) => {
  const { data, updatePersonal } = useCV();
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      updatePersonal('photoUrl', url);
    }
  };

  return (
    <div 
      className={`relative group cursor-pointer overflow-hidden ${className}`} 
      onClick={() => fileInputRef.current.click()}
    >
      <img src={data.personal.photoUrl} alt="Profile" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
        <span className="text-white text-xs font-bold bg-black/60 px-2 py-1 rounded">Change Photo</span>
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
