
export interface StoneEntry {
  name: string;
  energy: string;
  birthday: string;
  meaning: string;
  imageUrl: string;
}

export interface GroupedStone {
  name: string;
  energies: string[];
  birthdays: string[];
  meaning: string;
  imageUrl: string;
}

export type ViewType = 'summary' | 'matrix' | 'detail' | 'stones';

export interface FilterState {
  stone: string[];
  energy: string[];
  birthday: string;
}
