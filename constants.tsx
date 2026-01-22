
import React from 'react';

export const DAYS_ORDER = [
  "จันทร์",
  "อังคาร",
  "พุธกลางวัน",
  "พุธกลางคืน",
  "พฤหัสบดี",
  "ศุกร์",
  "เสาร์",
  "อาทิตย์"
];

export const ENERGY_ORDER = [
  "โชคลาภ",
  "การงาน",
  "ความรัก",
  "สุขภาพ",
  "อำนาจ"
];

export const getEnergyStyle = (energy: string): string => {
  switch (energy) {
    case 'โชคลาภ':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'การงาน':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'ความรัก':
      return 'bg-pink-100 text-pink-700 border-pink-200';
    case 'สุขภาพ':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'อำนาจ':
      return 'bg-purple-100 text-purple-700 border-purple-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

export const getDayStyle = (day: string): string => {
  switch (day) {
    case 'จันทร์':
      return 'bg-[#FDFD96] text-[#8B8B00] border-[#EEEE00]';
    case 'อังคาร':
      return 'bg-[#FFD1DC] text-[#C71585] border-[#FFB6C1]';
    case 'พุธกลางวัน':
      return 'bg-[#E1F1E1] text-[#2E8B57] border-[#90EE90]';
    case 'พุธกลางคืน':
      return 'bg-[#1A3A3A] text-[#E0F2F1] border-[#2F4F4F]';
    case 'พฤหัสบดี':
      return 'bg-[#FFE5B4] text-[#D2691E] border-[#FFCC80]';
    case 'ศุกร์':
      return 'bg-[#E0F7FA] text-[#00838F] border-[#B2EBF2]';
    case 'เสาร์':
      return 'bg-[#E1BEE7] text-[#4A148C] border-[#CE93D8]';
    case 'อาทิตย์':
      return 'bg-[#FFEBEE] text-[#C62828] border-[#EF9A9A]';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};

export const DEFAULT_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ5ZvlXv88m42y9DaVKW84XjeeliIwXS7z-5POTZYzYNB47qz5FLPcxiYO_5755jg/pub?output=csv";
