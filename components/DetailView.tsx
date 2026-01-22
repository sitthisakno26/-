
import React, { useState } from 'react';
import { GroupedStone } from '../types';
import { sortDays, sortEnergies } from '../services/stoneService';
import { getEnergyStyle, getDayStyle } from '../constants';
import { GoogleGenAI } from "@google/genai";

interface DetailViewProps {
  data: GroupedStone[];
  onBack: () => void;
}

const DetailView: React.FC<DetailViewProps> = ({ data, onBack }) => {
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState<Record<string, boolean>>({});

  const generateImage = async (stoneName: string) => {
    if (isGenerating[stoneName]) return;
    
    setIsGenerating(prev => ({ ...prev, [stoneName]: true }));
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { text: `${stoneName} gemstone, raw, natural photo, white background.` }
          ]
        }
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          setGeneratedImages(prev => ({ ...prev, [stoneName]: imageUrl }));
          break;
        }
      }
    } catch (error) {
      console.error("Gemini Image Gen Error:", error);
    } finally {
      setIsGenerating(prev => ({ ...prev, [stoneName]: false }));
    }
  };

  // Removed useEffect for automatic generation - now fully manual as requested.

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-white rounded-xl min-h-[400px] text-center border-2 border-dashed border-slate-200">
        <div className="p-8 bg-indigo-50 rounded-full mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-indigo-500 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-slate-700">เลือกหินเพื่อดูพลังงาน</h3>
        <p className="text-slate-500 mt-2">คลิกที่ชื่อหินเพื่อเริ่มการเชื่อมต่อพลัง</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {data.map((stone) => {
        const imageUrl = generatedImages[stone.name] || stone.imageUrl;
        const loading = isGenerating[stone.name];

        return (
          <div key={stone.name} className="bg-white rounded-[3rem] border border-slate-200 shadow-[0_20px_50px_rgba(0,0,0,0.08)] overflow-hidden flex flex-col md:flex-row min-h-[450px]">
            
            {/* Left: Image */}
            <div className="w-full md:w-[35%] bg-slate-50 relative border-r border-slate-100 flex items-center justify-center overflow-hidden">
              {loading && !imageUrl && (
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">GEMINI IS CRAFTING...</span>
                </div>
              )}
              
              {imageUrl ? (
                <div className="p-8 w-full h-full">
                   <div className="w-full h-full rounded-[2.5rem] overflow-hidden shadow-inner bg-white flex items-center justify-center border-4 border-white transition-transform hover:scale-105 duration-700">
                      <img 
                        src={imageUrl} 
                        alt={stone.name} 
                        className="w-full h-full object-cover"
                      />
                   </div>
                </div>
              ) : !loading && (
                <div className="flex flex-col items-center gap-6 p-8 text-center">
                  <div className="text-6xl grayscale opacity-20 mb-2">💎</div>
                  <button 
                    onClick={() => generateImage(stone.name)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl text-xs font-black shadow-lg hover:shadow-indigo-200 transition-all active:scale-95 flex items-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    สร้างภาพด้วย AI
                  </button>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tap to visualize this stone</p>
                </div>
              )}

              {imageUrl && (
                <button 
                  onClick={() => generateImage(stone.name)}
                  className="absolute bottom-6 right-6 bg-white/80 backdrop-blur-sm p-3 rounded-full text-indigo-600 shadow-lg hover:bg-white transition-all hover:scale-110 active:scale-90 z-20 border border-slate-100"
                  title="Generate New Image"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              )}
            </div>

            {/* Right: Focused Content */}
            <div className="flex-1 p-10 md:p-14 flex flex-col justify-between relative bg-gradient-to-br from-white via-white to-slate-50/50">
              <button 
                onClick={onBack}
                className="absolute top-8 right-8 p-2 text-slate-300 hover:text-indigo-600 transition-colors z-20"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div>
                <div className="inline-flex items-center gap-2 mb-3">
                  <span className="h-[2px] w-6 bg-indigo-600"></span>
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Gemstone Insights</span>
                </div>

                <h3 className="text-4xl md:text-6xl font-black text-indigo-950 mb-4 tracking-tighter leading-tight">
                  {stone.name}
                </h3>

                <div className="flex flex-wrap gap-2 mb-8">
                  {sortEnergies(stone.energies).map((energy) => (
                    <span key={energy} className={`px-4 py-1.5 rounded-xl text-[10px] font-black border-2 uppercase tracking-widest shadow-sm ${getEnergyStyle(energy)}`}>
                      {energy}
                    </span>
                  ))}
                </div>

                <div className="max-w-2xl">
                  <p className="text-xl md:text-2xl text-slate-700 font-bold leading-snug tracking-tight">
                    {stone.meaning || "พลังงานของหินชนิดนี้ยังไม่ได้ถูกบันทึกไว้..."}
                  </p>
                </div>
              </div>

              <div className="mt-10">
                <div className="mb-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">วันเกิดที่แนะนำ</div>
                <div className="flex flex-wrap gap-3">
                  {sortDays(stone.birthdays).map(day => (
                    <div key={day} className={`px-5 py-2 rounded-2xl text-sm font-black border-2 shadow-sm transition-transform hover:scale-105 cursor-default ${getDayStyle(day)}`}>
                      {day}
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        );
      })}
    </div>
  );
};

export default DetailView;
