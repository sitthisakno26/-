
import React, { useState, useEffect } from 'react';
import { StoneEntry } from '../types';
import { DAYS_ORDER, ENERGY_ORDER, getEnergyStyle } from '../constants';

interface MatrixTableProps {
  rawData: StoneEntry[];
  onStoneClick?: (stoneName: string) => void;
}

const MatrixTable: React.FC<MatrixTableProps> = ({ rawData, onStoneClick }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // ป้องกันการ Scroll หน้าหลักเมื่อขยายตาราง
  useEffect(() => {
    if (isExpanded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isExpanded]);

  const TableContent = () => (
    <table className="w-full text-center border-collapse text-sm min-w-[1200px] table-fixed">
      <thead>
        <tr className="bg-indigo-700 text-white">
          {/* มุมซ้ายบน: ตรึงทั้งบนและซ้าย */}
          <th className="p-5 border-r border-indigo-500 sticky top-0 left-0 z-50 bg-indigo-700 font-bold shadow-md w-40 text-xs">
            พลังงาน \ วันเกิด
          </th>
          {/* หัวตารางด้านบน: ตรึงไว้ด้านบน */}
          {DAYS_ORDER.map((day) => (
            <th key={day} className="p-4 font-bold border-r border-indigo-500 last:border-r-0 bg-indigo-700 sticky top-0 z-30 shadow-sm">
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ENERGY_ORDER.map((energy) => (
          <tr key={energy} className="border-b border-slate-300 last:border-b-0">
            {/* คอลัมน์ด้านซ้าย: ตรึงไว้ด้านซ้าย */}
            <td className={`p-4 border-r border-slate-300 sticky left-0 z-20 font-bold text-left shadow-sm ${getEnergyStyle(energy)}`}>
              {energy}
            </td>
            {DAYS_ORDER.map((day) => {
              const stonesInCell = [...new Set(
                rawData
                  .filter(item => item.energy === energy && item.birthday === day)
                  .map(item => item.name)
              )].sort((a, b) => (a as string).localeCompare(b as string, 'th'));

              return (
                <td key={`${energy}-${day}`} className={`p-3 border-r border-slate-300 last:border-r-0 align-top bg-white ${isExpanded ? 'min-h-[120px]' : 'h-24'}`}>
                  {stonesInCell.length > 0 ? (
                    <div className="flex flex-wrap gap-1 justify-center">
                      {stonesInCell.map((stone) => (
                        <button 
                          key={stone} 
                          onClick={() => {
                            if (isExpanded) setIsExpanded(false);
                            onStoneClick?.(stone);
                          }}
                          className="bg-indigo-50 px-2 py-1 rounded text-[11px] text-indigo-700 font-bold border border-indigo-200 shadow-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all cursor-pointer active:scale-95"
                          title={`คลิกเพื่อดูข้อมูล ${stone}`}
                        >
                          {stone}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-300 italic">-</span>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <>
      <div className="relative group">
        {/* Expand Toggle Button */}
        <button 
          onClick={() => setIsExpanded(true)}
          className="absolute -top-12 right-0 bg-white border border-slate-200 text-indigo-600 px-4 py-2 rounded-xl text-xs font-black shadow-sm hover:bg-indigo-50 transition-all flex items-center gap-2 z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
          ขยายเต็มจอ
        </button>

        <div className="overflow-auto rounded-xl shadow-sm border border-slate-300 bg-white max-h-[650px] relative">
          <TableContent />
        </div>
      </div>

      {/* Fullscreen Overlay */}
      {isExpanded && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300">
          <div className="bg-white w-full h-full rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border-4 border-indigo-500/20">
            {/* Header of Fullscreen view */}
            <div className="p-6 md:px-10 border-b border-slate-100 flex justify-between items-center bg-indigo-50/50 flex-shrink-0">
              <div>
                <h3 className="text-2xl font-black text-indigo-950 tracking-tight">เมทริกซ์พลังงาน (แบบละเอียด)</h3>
                <p className="text-sm text-slate-500 font-medium">มุมมองขยายเพื่อการวิเคราะห์พลังงานที่ครอบคลุม (เลื่อนดูได้ทั้งแกน X และ Y)</p>
              </div>
              <button 
                onClick={() => setIsExpanded(false)}
                className="bg-white p-4 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 shadow-lg transition-all active:scale-90 border border-slate-100"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content of Fullscreen view - The key to sticky is the overflow-auto here */}
            <div className="flex-1 overflow-auto p-0 relative">
              <div className="min-h-full">
                <TableContent />
              </div>
            </div>

            {/* Footer of Fullscreen view */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest flex-shrink-0">
              Stone Power Intelligence • Full Matrix View • Headers Frozen
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MatrixTable;
