import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Sync-looking storage backed by an in-memory map, hydrated once from
 * AsyncStorage on boot. Game logic can stay synchronous like the web app.
 */

const memory = new Map<string, string>();
let hydrated = false;
let hydratePromise: Promise<void> | null = null;
const pendingWrites = new Map<string, string | null>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

export function isStorageHydrated(): boolean {
  return hydrated;
}

export async function hydrateStorage(): Promise<void> {
  if (hydrated) return;
  if (hydratePromise) return hydratePromise;

  hydratePromise = (async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const flaKeys = keys.filter((k) => k.startsWith('fla:'));
      if (flaKeys.length > 0) {
        const pairs = await AsyncStorage.multiGet(flaKeys);
        for (const [key, value] of pairs) {
          if (value != null) memory.set(key, value);
        }
      }
    } catch {
      // Private / unavailable storage — in-memory only for this session.
    } finally {
      hydrated = true;
    }
  })();

  return hydratePromise;
}

function scheduleFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushStorage();
  }, 50);
}

export async function flushStorage(): Promise<void> {
  if (pendingWrites.size === 0) return;
  const batch = [...pendingWrites.entries()];
  pendingWrites.clear();
  try {
    const toSet: [string, string][] = [];
    const toRemove: string[] = [];
    for (const [key, value] of batch) {
      if (value === null) toRemove.push(key);
      else toSet.push([key, value]);
    }
    if (toSet.length) await AsyncStorage.multiSet(toSet);
    if (toRemove.length) await AsyncStorage.multiRemove(toRemove);
  } catch {
    // Persist failed — memory still holds the truth for this session.
  }
}

export const storage = {
  getItem(key: string): string | null {
    return memory.has(key) ? (memory.get(key) as string) : null;
  },
  setItem(key: string, value: string): void {
    memory.set(key, value);
    pendingWrites.set(key, value);
    scheduleFlush();
  },
  removeItem(key: string): void {
    memory.delete(key);
    pendingWrites.set(key, null);
    scheduleFlush();
  },
};
