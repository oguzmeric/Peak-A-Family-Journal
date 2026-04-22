import React, { createContext, useCallback, useContext, useMemo, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Gender, Mode, Palette, palettes, radius, spacing, typography, shadow } from './palettes';

type ThemeContextValue = {
  gender: Gender;
  mode: Mode;
  setGender: (g: Gender) => void;
  setMode: (m: Mode) => void;
  toggleMode: () => void;
  colors: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadow: typeof shadow;
};

const GENDER_KEY = 'peak.theme.gender';
const MODE_KEY = 'peak.theme.mode';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [gender, setGenderState] = useState<Gender>('boy');
  const [mode, setModeState] = useState<Mode>('day');

  useEffect(() => {
    AsyncStorage.getItem(GENDER_KEY).then((v) => {
      if (v === 'boy' || v === 'girl') setGenderState(v);
    });
    AsyncStorage.getItem(MODE_KEY).then((v) => {
      if (v === 'day' || v === 'night') setModeState(v);
    });
  }, []);

  const setGender = useCallback((g: Gender) => {
    setGenderState(g);
    AsyncStorage.setItem(GENDER_KEY, g).catch(() => {});
  }, []);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    AsyncStorage.setItem(MODE_KEY, m).catch(() => {});
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next = prev === 'day' ? 'night' : 'day';
      AsyncStorage.setItem(MODE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      gender,
      mode,
      setGender,
      setMode,
      toggleMode,
      colors: palettes[gender][mode],
      spacing,
      radius,
      typography,
      shadow,
    }),
    [gender, mode, setGender, setMode, toggleMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
