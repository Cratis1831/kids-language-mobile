import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import type { Locale } from '@/types';
import { storage } from '@/state/storage';
import { uiLocale as defaultUiLocale } from './config';
import { uiFor, type UiStrings } from './ui';

const STORAGE_KEY = 'fla:uiLocale';

interface LocaleContextValue {
  uiLocale: Locale;
  ui: UiStrings;
  setUiLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function loadStoredLocale(): Locale {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === 'fr' || raw === 'en') return raw;
  return defaultUiLocale;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [uiLocale, setUiLocaleState] = useState<Locale>(loadStoredLocale);

  const setUiLocale = useCallback((locale: Locale) => {
    setUiLocaleState(locale);
    storage.setItem(STORAGE_KEY, locale);
  }, []);

  return (
    <LocaleContext.Provider value={{ uiLocale, ui: uiFor(uiLocale), setUiLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within a LocaleProvider');
  return ctx;
}
