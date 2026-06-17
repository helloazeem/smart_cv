import React, { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useCV } from '../context/CVContext';
import { Sparkles, Settings, FileUp, Loader2, X } from 'lucide-react';

export default function AIAssistant() {
  const { setData } = useCV();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini'); // 'gemini' or 'deepseek'
  const [files, setFiles] = useState([]);
  const [rawText, setRawText] = useState('');
  const [extraInstructions, setExtraInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
  const deepseekKey = import.meta.env.VITE_DEEPSEEK_API_KEY || '';

  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });

  const handleGenerate = async () => {
    if (selectedModel === 'gemini' && files.length === 0) return setError("Please upload at least one image for Gemini.");
    if (selectedModel === 'deepseek' && !rawText) return setError("Please paste some raw text for DeepSeek.");
    if (selectedModel === 'gemini' && !geminiKey) return setError("Gemini API Key missing.");
    if (selectedModel === 'deepseek' && !deepseekKey) return setError("DeepSeek API Key missing.");

    setLoading(true);
    setError('');

    try {
      const promptText = `
        You are an expert OCR and Data Extraction AI. Extract the information from the provided data and output ONLY valid JSON matching this exact structure for a CV:
        {
          "personal": { "name": "...", "title": "...", "summary": "..." },
          "contact": [ { "id": "uuid", "icon": "phone", "value": "..." } ],
          "competencies": [ { "id": "uuid", "name": "...", "description": "..." } ],
          "personalDetails": [ { "id": "uuid", "label": "FATHER'S NAME", "value": "..." } ],
          "experience": [ { "id": "uuid", "title": "...", "date": "...", "company": "...", "bullets": [ { "id": "uuid", "text": "..." } ] } ],
          "education": [ { "id": "uuid", "degree": "...", "session": "...", "school": "...", "details": [ { "id": "uuid", "col1_label": "Grade:", "col1_value": "...", "col2_label": "...", "col2_value": "..." } ] } ]
        }
        IMPORTANT RULES:
        1. Extract a maximum of 3 or 4 core competencies.
        2. In personalDetails, DO NOT include Passport Issue Date, Passport Expiry Date, Sex, or Nationality. Only include essential details like Father's Name, Mother's Name, Date of Birth, Place of Birth, Passport Number.
        3. Do not wrap the JSON in markdown code blocks, just return raw JSON text. Make sure IDs are unique strings. Leave fields empty if not found.
        4. Write the professional summary in a professional tone without using the candidate's name. NEVER start the summary with the candidate's name.
      `;

      const finalPromptText = promptText + (extraInstructions ? `\n\nADDITIONAL USER INSTRUCTIONS & EXTRA DETAILS (Follow these strictly):\n${extraInstructions}` : '');

      let jsonStr = "";

      if (selectedModel === 'gemini') {
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); // Fast and multimodal
        
        const imageParts = await Promise.all(files.map(async file => {
          const base64Data = await fileToBase64(file);
          return {
            inlineData: {
              data: base64Data.split(',')[1],
              mimeType: file.type
            }
          };
        }));

        const result = await model.generateContent([finalPromptText, ...imageParts]);
        const response = await result.response;
        jsonStr = response.text();
      } else {
        // DeepSeek API
        const response = await fetch("https://api.deepseek.com/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${deepseekKey}`
          },
          body: JSON.stringify({
            model: "deepseek-chat",
            messages: [
              { role: "system", content: "You are a CV extraction agent. Return ONLY JSON." },
              { role: "user", content: finalPromptText + "\n\nDATA TO EXTRACT:\n" + rawText }
            ]
          })
        });

        if (!response.ok) throw new Error("DeepSeek API request failed");
        const dsData = await response.json();
        jsonStr = dsData.choices[0].message.content;
      }

      // Cleanup JSON string if it contains markdown
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const parsedData = JSON.parse(jsonStr);
      
      // Preserve photoUrl from existing state since AI won't return it
      setData(prev => ({
        ...parsedData,
        personal: {
          ...parsedData.personal,
          photoUrl: prev.personal.photoUrl
        }
      }));

      setIsOpen(false);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to generate CV from documents.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launch Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-50 flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-full text-sm font-bold shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:shadow-[0_0_30px_rgba(139,92,246,0.7)] transition-all hover:-translate-y-1 print:hidden"
      >
        <Sparkles size={18} />
        AI Auto-Fill
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#1e293b] w-full max-w-xl rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-700/50 bg-[#0f172a]">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="text-purple-400" /> AI Document Extractor
              </h2>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto">
              
              <div className="space-y-6">
                  
                  {/* Model Selector */}
                  <div className="flex gap-4">
                    <label className={`flex-1 cursor-pointer p-4 rounded-xl border ${selectedModel === 'gemini' ? 'border-purple-500 bg-purple-500/10' : 'border-slate-700 hover:bg-slate-800'}`}>
                      <input type="radio" name="model" checked={selectedModel === 'gemini'} onChange={() => setSelectedModel('gemini')} className="hidden" />
                      <div className="font-bold text-white text-sm mb-1">Gemini Pro 1.5</div>
                      <div className="text-xs text-slate-400">Best for images & screenshots</div>
                    </label>
                    <label className={`flex-1 cursor-pointer p-4 rounded-xl border ${selectedModel === 'deepseek' ? 'border-purple-500 bg-purple-500/10' : 'border-slate-700 hover:bg-slate-800'}`}>
                      <input type="radio" name="model" checked={selectedModel === 'deepseek'} onChange={() => setSelectedModel('deepseek')} className="hidden" />
                      <div className="font-bold text-white text-sm mb-1">DeepSeek</div>
                      <div className="text-xs text-slate-400">Text processing only</div>
                    </label>
                  </div>

                  {selectedModel === 'gemini' ? (
                    <>
                      <div className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center hover:border-purple-500 hover:bg-purple-500/5 transition-colors relative">
                        <input 
                          type="file" 
                          multiple 
                          accept="image/*,application/pdf" 
                          onChange={(e) => setFiles(Array.from(e.target.files))} 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                        />
                        <FileUp className="mx-auto text-slate-400 mb-3" size={32} />
                        <p className="text-sm text-slate-300 font-bold">Click or drag images to upload</p>
                        <p className="text-xs text-slate-500 mt-1">Passports, Diplomas, Exp. Certificates</p>
                      </div>

                      {files.length > 0 && (
                        <div className="text-xs text-slate-400">
                          <strong>{files.length}</strong> file(s) selected
                        </div>
                      )}
                    </>
                  ) : (
                    <div>
                      <textarea 
                        className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 text-white text-sm focus:outline-none focus:border-purple-500"
                        placeholder="Paste raw text here (OCR data, raw text from certificates) for DeepSeek to process..."
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                      />
                    </div>
                  )}

                  {error && <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-xs">{error}</div>}

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">Additional Instructions & Data (Optional)</label>
                    <textarea 
                      className="w-full h-20 bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-purple-500"
                      placeholder="E.g., Please add Address: 123 Main St, email: me@example.com..."
                      value={extraInstructions}
                      onChange={(e) => setExtraInstructions(e.target.value)}
                    />
                  </div>

                  <button 
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-bold text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                  >
                    {loading ? <><Loader2 size={16} className="animate-spin" /> Extracting Data...</> : <><Sparkles size={16} /> Auto-Fill CV</>}
                  </button>

              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}
