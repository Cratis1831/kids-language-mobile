import { useCallback } from 'react';
import * as Speech from 'expo-speech';
import type { Locale } from '@/types';
import { contentLocale } from '@/i18n/config';

const localeToLang: Record<Locale, string> = {
  fr: 'fr-FR',
  en: 'en-US',
};

interface UseSpeech {
  supported: boolean;
  speak: (text: string, locale?: Locale) => void;
  cancel: () => void;
}

export function useSpeech(): UseSpeech {
  const speak = useCallback((text: string, locale: Locale = contentLocale) => {
    if (!text) return;
    Speech.stop();
    Speech.speak(text, {
      language: localeToLang[locale] ?? locale,
      rate: 0.9,
      pitch: 1.0,
    });
  }, []);

  const cancel = useCallback(() => {
    Speech.stop();
  }, []);

  return { supported: true, speak, cancel };
}
