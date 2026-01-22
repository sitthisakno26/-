
import React, { useMemo } from 'react';
import { GroupedStone } from '../types';

interface StoneIndexViewProps {
  data: GroupedStone[];
  onStoneClick: (stoneName: string) => void;
}

const StoneIndexView: React.FC<StoneIndexViewProps> = ({ data, onStoneClick }) => {
  const groupedByInitial = useMemo(() => {
    const groups: Record<string, GroupedStone[]> = {};
    
    data.forEach(stone => {
      const initial = stone.name.charAt(0).toUpperCase();
      if (!groups[initial]) {
        groups[initial] = [];
      }
      groups[initial].push(stone);
    });

    return Object.keys(groups)
      .sort((a, b) => a.localeCompare(b, 'th'))
      .reduce((acc, key) => {
        acc[key] = groups[key].sort((a, b) => a.name.localeCompare(b.name, 'th'));
        return acc;
      }, {} as Record<string, GroupedStone[]>);
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 bg-white rounded-xl">
        <p className="text-xl italic text-center">ไม่พบข้อมูลรายชื่อหิน</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-10">
        {/* Fix: Explicitly cast Object.entries to [string, GroupedStone[]][] to avoid 'stones' being inferred as 'unknown' */}
        {(Object.entries(groupedByInitial) as [string, GroupedStone[]][]).map(([initial, stones]) => (
          <div key={initial} className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-3xl font-black text-indigo-200 select-none">
                {initial}
              </div>
              <div className="h-[1px] flex-1 bg-slate-100"></div>
            </div>
            <div className="flex flex-col gap-1.5">
              {stones.map(stone => (
                <button
                  key={stone.name}
                  onClick={() => onStoneClick(stone.name)}
                  className="text-left px-3 py-2 rounded-xl text-sm font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all group flex justify-between items-center"
                >
                  <span className="truncate">{stone.name}</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoneIndexView;
