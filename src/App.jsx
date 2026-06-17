import React, { useState } from 'react';
import { CVProvider } from './context/CVContext';
import { allTemplatesList } from './templates/Templates';
import AIAssistant from './components/AIAssistant';

function CVApp() {
  const [activeTemplateIndex, setActiveTemplateIndex] = useState(0);
  const ActiveTemplate = allTemplatesList[activeTemplateIndex];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden font-sans flex flex-col items-center py-16 print:py-0 bg-[#0B1120] print:bg-white text-slate-100 pb-40">
      
      {/* 
        ==============================
        1. Ambient Canvas Background 
        ==============================
      */}
      <div className="fixed inset-0 z-0 pointer-events-none print:hidden overflow-hidden">
        {/* Subtle dot grid pattern */}
        <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
        {/* Glowing Ambient Orbs */}
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-indigo-600/20 rounded-full blur-[120px] mix-blend-screen"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-blue-500/20 rounded-full blur-[120px] mix-blend-screen"></div>
      </div>

      {/* 
        ==============================
        2. CV Presentation Wrapper
        ==============================
      */}
      <div className="relative z-10 w-full flex justify-center group">
        <div className="relative">
          {/* Pulsing Backglow behind CV */}
          <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/30 to-purple-500/30 blur-2xl opacity-50 group-hover:opacity-80 transition-opacity duration-1000 rounded-3xl print:hidden"></div>
          
          {/* Actual CV Paper */}
          <div className="relative ring-1 ring-white/10 shadow-[0_30px_100px_-15px_rgba(0,0,0,0.8)] print:ring-0 print:shadow-none">
            <ActiveTemplate />
          </div>
        </div>
      </div>

      {/* 
        ==============================
        3. macOS Style Glassmorphic Dock
        ==============================
      */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 print:hidden flex items-center gap-6">
        
        {/* Dock Container */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.5)] rounded-full px-6 py-4 flex items-center gap-8">
          
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[10px] tracking-widest uppercase text-slate-400">Template</span>
            <div className="flex gap-2 items-center">
              {allTemplatesList.map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setActiveTemplateIndex(i)}
                  className={`relative flex items-center justify-center w-9 h-9 rounded-full text-xs font-bold transition-all duration-300 ${
                    activeTemplateIndex === i 
                    ? 'bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.5)] scale-110' 
                    : 'bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white hover:scale-105 border border-white/5'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="w-px h-8 bg-white/10"></div>

          <button 
            onClick={handlePrint}
            className="flex shrink-0 items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-900 rounded-full text-sm font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] transition-all hover:-translate-y-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
            Export PDF
          </button>

        </div>

      </div>

      <AIAssistant />
    </div>
  );
}

export default function App() {
  return (
    <CVProvider>
      <CVApp />
    </CVProvider>
  );
}
