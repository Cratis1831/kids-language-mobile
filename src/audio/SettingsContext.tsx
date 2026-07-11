import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { storage } from '@/state/storage';
import { setMusicOn, setSoundOn, sfx, startMusic } from './audio';

const MUSIC_KEY = 'fla:music';
const SOUND_KEY = 'fla:sound';

interface AudioSettings {
  musicOn: boolean;
  soundOn: boolean;
  toggleMusic: () => void;
  toggleSound: () => void;
  kickstartMusic: () => void;
}

const SettingsContext = createContext<AudioSettings | null>(null);

function loadFlag(key: string): boolean {
  return storage.getItem(key) !== '0';
}

function saveFlag(key: string, on: boolean): void {
  storage.setItem(key, on ? '1' : '0');
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [musicOn, setMusic] = useState(() => loadFlag(MUSIC_KEY));
  const [soundOn, setSound] = useState(() => loadFlag(SOUND_KEY));

  useEffect(() => setMusicOn(musicOn), [musicOn]);
  useEffect(() => setSoundOn(soundOn), [soundOn]);

  const kickstartMusic = useCallback(() => {
    if (musicOn) startMusic();
  }, [musicOn]);

  const toggleMusic = useCallback(() => {
    setMusic((on) => {
      const next = !on;
      saveFlag(MUSIC_KEY, next);
      setMusicOn(next);
      if (next) startMusic();
      return next;
    });
  }, []);

  const toggleSound = useCallback(() => {
    setSound((on) => {
      const next = !on;
      saveFlag(SOUND_KEY, next);
      setSoundOn(next);
      if (next) sfx.click();
      return next;
    });
  }, []);

  return (
    <SettingsContext.Provider
      value={{ musicOn, soundOn, toggleMusic, toggleSound, kickstartMusic }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useAudioSettings(): AudioSettings {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useAudioSettings must be used within a SettingsProvider');
  return ctx;
}
