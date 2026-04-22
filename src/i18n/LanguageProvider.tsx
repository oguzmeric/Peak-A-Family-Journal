import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import { strings, Lang, StringPath } from './strings';

type Params = Record<string, string | number>;

type TFn = (path: StringPath, params?: Params) => string;

type LanguageContextValue = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: TFn;
};

const STORAGE_KEY = 'peak.lang';

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getByPath(obj: any, path: string): string {
  const parts = path.split('.');
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return path;
    cur = cur[p];
  }
  return typeof cur === 'string' ? cur : path;
}

function interpolate(str: string, params?: Params): string {
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? `{${k}}`));
}

function detectDefault(): Lang {
  const locales = Localization.getLocales();
  const code = locales?.[0]?.languageCode?.toLowerCase();
  return code === 'tr' ? 'tr' : 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('tr');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === 'tr' || v === 'en') setLangState(v);
      else setLangState(detectDefault());
    });
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(STORAGE_KEY, l).catch(() => {});
  }, []);

  const t = useCallback<TFn>(
    (path, params) => interpolate(getByPath(strings[lang], path), params),
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used within LanguageProvider');
  return ctx;
}

export function useT() {
  return useLang().t;
}
