import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../config/constants';

export type ThemeMode = 'dark' | 'light';
export type ExpressivePalette = 'emerald' | 'indigo' | 'cobalt' | 'rose';

export interface PaletteOption {
  id: ExpressivePalette;
  name: string;
  swatch: string;
  secondarySwatch: string;
}

export const EXPRESSIVE_PALETTES: PaletteOption[] = [
  { id: 'emerald', name: 'Botanical Sage', swatch: '#0B6B46', secondarySwatch: '#6EE7B7' },
  { id: 'indigo', name: 'Google Violet', swatch: '#5B46C6', secondarySwatch: '#D0BCFF' },
  { id: 'cobalt', name: 'DeepMind Sky', swatch: '#00629D', secondarySwatch: '#90CDFF' },
  { id: 'rose', name: 'Editorial Berry', swatch: '#984061', secondarySwatch: '#FFB0C8' },
];

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>('light');

  const [palette, setPalette] = useState<ExpressivePalette>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.palette);
      if (saved === 'emerald' || saved === 'indigo' || saved === 'cobalt' || saved === 'rose') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'emerald';
  });

  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.theme);
    } catch {
      // Ignore localStorage access errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', palette);
    try {
      localStorage.setItem(STORAGE_KEYS.palette, palette);
    } catch {
      // Ignore storage errors
    }
  }, [palette]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme, toggleTheme, palette, setPalette };
}
