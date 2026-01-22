
import { StoneEntry } from '../types';

export async function fetchStoneData(url: string): Promise<StoneEntry[]> {
  try {
    const cleanUrl = url.trim();
    if (!cleanUrl) throw new Error("กรุณาระบุ URL ของ Google Sheets");

    const cacheBuster = `t=${Date.now()}`;
    const finalUrl = cleanUrl + (cleanUrl.includes('?') ? '&' : '?') + cacheBuster;
    
    const response = await fetch(finalUrl, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-cache'
    });
    
    if (!response.ok) {
      throw new Error(`ไม่สามารถเข้าถึงข้อมูลได้ (${response.status})`);
    }

    const csvText = await response.text();
    return parseCsv(csvText);
  } catch (error: any) {
    console.error("Fetch Error:", error);
    throw error;
  }
}

function parseCsv(text: string): StoneEntry[] {
  const lines = text.split(/\r?\n/);
  const result: StoneEntry[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const row = parseCsvLine(line);
    
    if (row.length >= 3) {
      const name = row[0]?.trim();
      const energy = row[1]?.trim();
      const birthday = row[2]?.trim();
      const meaning = row[3]?.trim() || ""; 
      // ลบการดึง imageUrl จากคอลัมน์ E ออก เพื่อไปใช้ Gemini แทนใน UI
      const imageUrl = ""; 

      if (name && energy && birthday) {
        result.push({ name, energy, birthday, meaning, imageUrl });
      }
    }
  }
  return result;
}

function parseCsvLine(text: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

export function sortDays(days: string[]): string[] {
  const DAYS_PRIORITY: Record<string, number> = {
    "จันทร์": 1, "อังคาร": 2, "พุธกลางวัน": 3, "พุธกลางคืน": 4, 
    "พฤหัสบดี": 5, "ศุกร์": 6, "เสาร์": 7, "อาทิตย์": 8
  };
  return [...days].sort((a, b) => (DAYS_PRIORITY[a] || 99) - (DAYS_PRIORITY[b] || 99));
}

export function sortEnergies(energies: string[]): string[] {
  const ENERGY_PRIORITY: Record<string, number> = {
    "โชคลาภ": 1, "การงาน": 2, "ความรัก": 3, "สุขภาพ": 4, "อำนาจ": 5
  };
  return [...energies].sort((a, b) => (ENERGY_PRIORITY[a] || 99) - (ENERGY_PRIORITY[b] || 99));
}
