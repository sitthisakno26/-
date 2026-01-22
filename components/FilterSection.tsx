
import React, { useState, useRef, useEffect } from 'react';
import { FilterState } from '../types';
import { DAYS_ORDER, ENERGY_ORDER } from '../constants';

interface FilterSectionProps {
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: any) => void;
  onReset: () => void;
  uniqueStones: string[];
}

const FilterSection: React.FC<FilterSectionProps> = ({ 
  filters, 
  onFilterChange, 
  onReset, 
  uniqueStones 
}) => {
  const [isStoneOpen, setIsStoneOpen] = useState(false);
  const [isEnergyOpen, setIsEnergyOpen] = useState(false);
  const [stoneSearch, setStoneSearch] = useState('');
  
  const stoneDropdownRef = useRef<HTMLDivElement>(null);
  const energyDropdownRef = useRef<HTMLDivElement>(null);

  // ปิด dropdown เมื่อคลิกข้างนอก
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (stoneDropdownRef.current && !stoneDropdownRef.current.contains(event.target as Node)) {
        setIsStoneOpen(false);
      }
      if (energyDropdownRef.current && !energyDropdownRef.current.contains(event.target as Node)) {
        setIsEnergyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredStones = uniqueStones.filter(s => 
    s.toLowerCase().includes(stoneSearch.toLowerCase())
  );

  const toggleStone = (stone: string) => {
    const current = [...filters.stone];
    const index = current.indexOf(stone);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(stone);
    }
    onFilterChange('stone', current);
  };

  const toggleEnergy = (energy: string) => {
    const current = [...filters.energy];
    const index = current.indexOf(energy);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(energy);
    }
    onFilterChange('energy', current);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8 grid grid-cols-1 md:grid-cols-4 gap-6">
      {/* Stone Filter (Searchable Multi-select Dropdown) */}
      <div className="space-y-2 relative" ref={stoneDropdownRef}>
        <label className="block text-sm font-bold text-slate-700 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
          หิน (Stone) <span className="text-[10px] text-slate-400 font-normal">(เลือกได้หลายอย่าง)</span>
        </label>
        <div className="relative">
          <div 
            onClick={() => setIsStoneOpen(!isStoneOpen)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-slate-600 focus-within:ring-2 focus-within:ring-indigo-500 outline-none bg-slate-50 cursor-pointer flex justify-between items-center min-h-[42px]"
          >
            <div className="flex-1 overflow-hidden">
               <input 
                type="text"
                placeholder={filters.stone.length === 0 ? "พิมพ์เพื่อค้นหา/เลือกหิน..." : `เลือกแล้ว ${filters.stone.length} หิน`}
                value={stoneSearch}
                onFocus={(e) => { e.stopPropagation(); setIsStoneOpen(true); }}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  setStoneSearch(e.target.value);
                  setIsStoneOpen(true);
                }}
                className="w-full bg-transparent outline-none text-sm placeholder:text-slate-400"
              />
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 text-slate-400 transition-transform ${isStoneOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {isStoneOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-72 overflow-y-auto overflow-x-hidden">
            <div className="sticky top-0 bg-white border-b border-slate-50 p-2 flex justify-between gap-2">
               <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onFilterChange('stone', []);
                  }}
                  className="text-[10px] text-indigo-600 font-bold px-2 py-1 hover:bg-indigo-50 rounded"
               >
                 ล้างค่า
               </button>
               {stoneSearch && (
                 <span className="text-[10px] text-slate-400 italic self-center">ผลการค้นหา: {filteredStones.length}</span>
               )}
               <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    // เลือกทั้งหมดที่ผ่านการ filter อยู่ ณ ตอนนี้
                    const newSelection = Array.from(new Set([...filters.stone, ...filteredStones]));
                    onFilterChange('stone', newSelection);
                  }}
                  className="text-[10px] text-indigo-600 font-bold px-2 py-1 hover:bg-indigo-50 rounded"
               >
                 เลือกตามค้นหา
               </button>
            </div>
            <div className="flex flex-col">
              {filteredStones.length > 0 ? (
                filteredStones.map(s => (
                  <div 
                    key={s} 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStone(s);
                    }}
                    className={`px-4 py-2.5 hover:bg-indigo-50 cursor-pointer text-sm font-medium flex items-center gap-3 ${filters.stone.includes(s) ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'}`}
                  >
                    <div className={`w-4 h-4 border rounded flex items-center justify-center transition-colors ${filters.stone.includes(s) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}>
                      {filters.stone.includes(s) && (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <span className="truncate">{s}</span>
                  </div>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-slate-400 text-center">ไม่พบชื่อหินที่ค้นหา</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Energy Filter (Multi-select Dropdown) */}
      <div className="space-y-2 relative" ref={energyDropdownRef}>
        <label className="block text-sm font-bold text-slate-700 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          พลังงาน (Energy) <span className="text-[10px] text-slate-400 font-normal">(เลือกได้หลายอย่าง)</span>
        </label>
        <div 
          onClick={() => setIsEnergyOpen(!isEnergyOpen)}
          className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 cursor-pointer flex justify-between items-center min-h-[42px]"
        >
          <span className="text-sm truncate">
            {filters.energy.length === 0 
              ? 'ทั้งหมด (All Energies)' 
              : filters.energy.length === 1 
                ? filters.energy[0] 
                : `เลือกแล้ว ${filters.energy.length} อย่าง`}
          </span>
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 text-slate-400 transition-transform ${isEnergyOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {isEnergyOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl p-2">
            <div className="flex flex-col gap-1">
              {ENERGY_ORDER.map(energy => (
                <div 
                  key={energy}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleEnergy(energy);
                  }}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${filters.energy.includes(energy) ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}
                >
                  <div className={`w-4 h-4 border rounded flex items-center justify-center transition-colors ${filters.energy.includes(energy) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}>
                    {filters.energy.includes(energy) && (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm font-medium">{energy}</span>
                </div>
              ))}
              <div className="border-t border-slate-100 mt-1 pt-1 flex justify-between">
                 <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onFilterChange('energy', []);
                  }}
                  className="text-[11px] text-indigo-600 font-bold px-3 py-1 hover:bg-indigo-50 rounded"
                 >
                   ล้างค่า
                 </button>
                 <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onFilterChange('energy', [...ENERGY_ORDER]);
                  }}
                  className="text-[11px] text-indigo-600 font-bold px-3 py-1 hover:bg-indigo-50 rounded"
                 >
                   เลือกทั้งหมด
                 </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-bold text-slate-700 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          วันเกิด (Birthday)
        </label>
        <select 
          value={filters.birthday}
          onChange={(e) => onFilterChange('birthday', e.target.value)}
          className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 text-sm"
        >
          <option value="">ทั้งหมด (All Days)</option>
          {DAYS_ORDER.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      <div className="flex items-end">
        <button 
          onClick={() => {
            onReset();
            setStoneSearch('');
          }}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 py-2.5 rounded-lg font-bold transition flex items-center justify-center gap-2 shadow-sm text-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          ล้างตัวกรอง
        </button>
      </div>
    </div>
  );
};

export default FilterSection;
