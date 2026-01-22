
import React from 'react';
import { GroupedStone } from '../types';
import { sortDays, sortEnergies } from '../services/stoneService';
import { getEnergyStyle } from '../constants';

interface SummaryTableProps {
  data: GroupedStone[];
  onStoneClick?: (stoneName: string) => void;
}

const SummaryTable: React.FC<SummaryTableProps> = ({ data, onStoneClick }) => {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 bg-white rounded-xl">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-xl italic">ไม่พบข้อมูลตามเงื่อนไขที่ระบุ</p>
      </div>
    );
  }

  return (
    <div className="overflow-auto rounded-xl shadow-sm border border-slate-200 bg-white max-h-[650px]">
      <table className="w-full text-left border-collapse">
        <thead className="sticky top-0 z-20 shadow-sm">
          <tr className="bg-slate-100 border-b border-slate-300">
            <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-600 w-[15%] bg-slate-100">ชื่อหิน (Name)</th>
            <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-600 w-[20%] bg-slate-100">พลังงาน (Energy)</th>
            <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-600 w-[25%] bg-slate-100">วันเกิด (Birthday)</th>
            <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-600 bg-slate-100">ความหมาย (Meaning)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {data.map((stone) => (
            <tr key={stone.name} className="hover:bg-indigo-50/30 transition-colors group">
              <td className="p-4 align-top">
                <button 
                  onClick={() => onStoneClick?.(stone.name)}
                  className="font-bold text-indigo-900 group-hover:text-indigo-600 underline decoration-indigo-200 underline-offset-4 decoration-2 transition-all text-left"
                >
                  {stone.name}
                </button>
              </td>
              <td className="p-4 align-top">
                <div className="flex flex-wrap gap-1.5">
                  {sortEnergies(stone.energies).map((energy) => (
                    <span 
                      key={energy} 
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getEnergyStyle(energy)}`}
                    >
                      {energy}
                    </span>
                  ))}
                </div>
              </td>
              <td className="p-4 text-xs text-slate-600 font-medium leading-relaxed align-top">
                {sortDays(stone.birthdays).join(', ')}
              </td>
              <td className="p-4 text-sm text-slate-600 leading-relaxed align-top italic">
                {stone.meaning || <span className="text-slate-300">ไม่มีข้อมูลความหมาย</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SummaryTable;
