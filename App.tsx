
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { StoneEntry, GroupedStone, ViewType, FilterState } from './types';
import { fetchStoneData } from './services/stoneService';
import { DEFAULT_SHEET_URL } from './constants';
import FilterSection from './components/FilterSection';
import SummaryTable from './components/SummaryTable';
import MatrixTable from './components/MatrixTable';
import DetailView from './components/DetailView';
import StoneIndexView from './components/StoneIndexView';

// Fixed SVG Logo Component based on User's image
const NextSLogo = () => (
  <div className="w-14 h-14 rounded-2xl shadow-lg border-2 border-white overflow-hidden bg-[#0a1a1a] flex items-center justify-center relative group transition-transform hover:scale-105">
    <svg viewBox="0 0 100 100" className="w-full h-full p-1">
      <defs>
        <linearGradient id="crystalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#50C878', stopOpacity: 1 }} />
          <stop offset="50%" style={{ stopColor: '#FFD700', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#006400', stopOpacity: 1 }} />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      {/* Hexagonal Crystal Shape */}
      <path 
        d="M50 10 L85 30 L85 70 L50 90 L15 70 L15 30 Z" 
        fill="none" 
        stroke="url(#crystalGrad)" 
        strokeWidth="3"
        filter="url(#glow)"
      />
      <path 
        d="M50 10 L85 30 L85 70 L50 90 L15 70 L15 30 Z" 
        fill="rgba(80, 200, 120, 0.1)" 
      />
      {/* Central 'ns' text */}
      <text 
        x="50" 
        y="58" 
        textAnchor="middle" 
        className="font-serif italic" 
        style={{ fill: '#FFD700', fontSize: '28px', fontWeight: 'bold', filter: 'url(#glow)' }}
      >
        ns
      </text>
      {/* Decorative lines */}
      <line x1="15" y1="30" x2="85" y2="70" stroke="rgba(255,215,0,0.2)" strokeWidth="1" />
      <line x1="85" y1="30" x2="15" y2="70" stroke="rgba(255,215,0,0.2)" strokeWidth="1" />
    </svg>
  </div>
);

const App: React.FC = () => {
  const [sheetUrl, setSheetUrl] = useState<string>(() => {
    const saved = localStorage.getItem('stone_sheet_url');
    return saved && saved.includes('pub?output=csv') ? saved : DEFAULT_SHEET_URL;
  });
  
  const [rawData, setRawData] = useState<StoneEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAutoSyncing, setIsAutoSyncing] = useState<boolean>(true);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [view, setView] = useState<ViewType>('summary');
  const [filters, setFilters] = useState<FilterState>({
    stone: [],
    energy: [],
    birthday: ''
  });

  const [selectedStoneName, setSelectedStoneName] = useState<string | null>(null);

  const sheetUrlRef = useRef(sheetUrl);
  useEffect(() => {
    sheetUrlRef.current = sheetUrl;
  }, [sheetUrl]);

  const syncData = useCallback(async (url: string, showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError(null);
    try {
      const data = await fetchStoneData(url);
      setRawData(data);
      setLastSync(new Date());
      localStorage.setItem('stone_sheet_url', url);
    } catch (err: any) {
      console.error("Sync Error UI:", err.message);
      setError("ไม่สามารถโหลดข้อมูลได้ โปรดตรวจสอบการ Publish CSV ของ Google Sheets");
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    syncData(sheetUrl);
  }, []);

  useEffect(() => {
    if (!isAutoSyncing) return;
    const interval = setInterval(() => {
      syncData(sheetUrlRef.current, false);
    }, 60000);
    return () => clearInterval(interval);
  }, [isAutoSyncing]);

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setSelectedStoneName(null);
  };

  const handleResetFilters = () => {
    setFilters({ stone: [], energy: [], birthday: '' });
    setSelectedStoneName(null);
  };

  const handleStoneClick = (stoneName: string) => {
    setSelectedStoneName(stoneName);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewChange = (newView: ViewType) => {
    setView(newView);
    if (newView !== 'detail') {
      setSelectedStoneName(null);
    }
  };

  const groupStoneEntries = (entries: StoneEntry[]) => {
    const map = new Map<string, GroupedStone>();
    entries.forEach(item => {
      if (!map.has(item.name)) {
        map.set(item.name, {
          name: item.name,
          energies: [],
          birthdays: [],
          meaning: item.meaning,
          imageUrl: item.imageUrl
        });
      }
      const entry = map.get(item.name)!;
      if (!entry.energies.includes(item.energy)) entry.energies.push(item.energy);
      if (!entry.birthdays.includes(item.birthday)) entry.birthdays.push(item.birthday);
      if (!entry.meaning && item.meaning) entry.meaning = item.meaning;
      if (!entry.imageUrl && item.imageUrl) entry.imageUrl = item.imageUrl;
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'th'));
  };

  const filteredRawData = useMemo(() => {
    return rawData.filter(item => {
      const matchStone = filters.stone.length === 0 || filters.stone.includes(item.name);
      const matchEnergy = filters.energy.length === 0 || filters.energy.includes(item.energy);
      const matchBirthday = !filters.birthday || item.birthday === filters.birthday;
      return matchStone && matchEnergy && matchBirthday;
    });
  }, [rawData, filters]);

  const groupedData = useMemo(() => groupStoneEntries(filteredRawData), [filteredRawData]);

  const allGroupedData = useMemo(() => groupStoneEntries(rawData), [rawData]);

  const detailData = useMemo(() => {
    if (selectedStoneName) {
      const specificEntries = rawData.filter(d => d.name === selectedStoneName);
      return groupStoneEntries(specificEntries);
    }
    return [];
  }, [selectedStoneName, rawData]);

  const uniqueStones = useMemo(() => {
    return Array.from(new Set(rawData.map(d => d.name))).sort((a, b) => (a as string).localeCompare(b as string, 'th'));
  }, [rawData]);

  return (
    <div className="min-h-screen p-4 md:p-10 max-w-7xl mx-auto">
      <header className="mb-10 flex flex-col lg:flex-row justify-between items-center gap-6">
        <div className="text-center lg:text-left">
          <h1 className="text-4xl font-extrabold text-indigo-900 tracking-tight flex items-center gap-4 justify-center lg:justify-start">
            <NextSLogo />
            Stone Power Dashboard
          </h1>
          <p className="text-slate-500 mt-2 font-medium">สัมผัสพลังงานหินมงคล อัพเดทเรียลไทม์จากจักรวาลข้อมูล</p>
        </div>

        <div className="w-full lg:w-auto flex flex-col items-end gap-2">
          <div className="flex gap-2 w-full max-w-xl">
            <input 
              type="text" 
              value={sheetUrl}
              onChange={(e) => setSheetUrl(e.target.value)}
              placeholder="Google Sheets CSV URL..."
              className={`flex-1 border ${error ? 'border-red-300' : 'border-slate-300'} rounded-2xl px-5 py-3 text-sm focus:ring-4 focus:ring-indigo-100 outline-none bg-white shadow-sm transition-all`}
            />
            <button 
              onClick={() => syncData(sheetUrl)}
              disabled={isLoading}
              className={`bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl text-sm font-black transition shadow-xl active:scale-95 flex items-center gap-2 whitespace-nowrap ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? 'SYNCING...' : 'SYNC DATA'}
            </button>
          </div>
        </div>
      </header>

      <FilterSection 
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        uniqueStones={uniqueStones}
      />

      <div className="flex gap-2 mb-0 px-2 overflow-x-auto pb-1 scrollbar-hide">
        <button 
          onClick={() => handleViewChange('summary')}
          className={`px-6 md:px-8 py-4 rounded-t-3xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all border-t border-x whitespace-nowrap ${view === 'summary' ? 'bg-white text-indigo-700 border-slate-200' : 'bg-transparent text-slate-400 border-transparent hover:text-indigo-400'}`}
        >
          สรุปภาพรวม
        </button>
        <button 
          onClick={() => handleViewChange('matrix')}
          className={`px-6 md:px-8 py-4 rounded-t-3xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all border-t border-x whitespace-nowrap ${view === 'matrix' ? 'bg-white text-indigo-700 border-slate-200' : 'bg-transparent text-slate-400 border-transparent hover:text-indigo-400'}`}
        >
          เมทริกซ์พลังงาน
        </button>
        <button 
          onClick={() => handleViewChange('stones')}
          className={`px-6 md:px-8 py-4 rounded-t-3xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all border-t border-x whitespace-nowrap ${view === 'stones' ? 'bg-white text-indigo-700 border-slate-200' : 'bg-transparent text-slate-400 border-transparent hover:text-indigo-400'}`}
        >
          ดัชนีรายชื่อ
        </button>
        <button 
          onClick={() => handleViewChange('detail')}
          className={`px-6 md:px-8 py-4 rounded-t-3xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all border-t border-x whitespace-nowrap ${view === 'detail' ? 'bg-white text-indigo-700 border-slate-200' : 'bg-transparent text-slate-400 border-transparent hover:text-indigo-400'}`}
        >
          ข้อมูลเชิงลึก
        </button>
      </div>

      <div className="bg-white p-4 md:p-8 rounded-b-[2.5rem] rounded-tr-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.05)] border border-slate-200 min-h-[500px]">
        {view === 'summary' && <SummaryTable data={groupedData} onStoneClick={handleStoneClick} />}
        {view === 'matrix' && <MatrixTable rawData={filteredRawData} onStoneClick={handleStoneClick} />}
        {view === 'stones' && <StoneIndexView data={allGroupedData} onStoneClick={handleStoneClick} />}
        {view === 'detail' && (
          <DetailView 
            data={detailData} 
            onBack={() => handleViewChange('summary')} 
          />
        )}
      </div>

      <footer className="mt-12 text-center text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em] pb-10">
        <p>© 2024 Stone Power Intelligence • Last Updated: {lastSync?.toLocaleTimeString() || 'N/A'}</p>
      </footer>
    </div>
  );
};

export default App;
