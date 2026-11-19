type Entry = {
  value: unknown;
  expires: number;
  pending?: Promise<unknown>;
  load?: () => Promise<unknown>;
  listeners: Set<() => void>;
};

const entries = new Map<string, Entry>();
let session = 0;

function entryFor(key: string): Entry {
  let entry = entries.get(key);
  if (!entry) {
    entry = { value: undefined, expires: 0, listeners: new Set() };
    entries.set(key, entry);
  }
  return entry;
}

export function cachedValue<T>(key: string): T | undefined {
  return entries.get(key)?.value as T | undefined;
}

export function subscribeCache(key: string, listener: () => void): () => void {
  const entry = entryFor(key);
  entry.listeners.add(listener);
  return () => { entry.listeners.delete(listener); };
}

export function setCachedValue<T>(key: string, value: T): void {
  const entry = entryFor(key);
  entry.value = value;
  entry.listeners.forEach((listener) => listener());
}

export function readCached<T>(key: string, load: () => Promise<T>, maxAge = 30_000): Promise<T> {
  const entry = entryFor(key);
  entry.load = load;
  const refresh = () => {
    if (entry.pending) return entry.pending as Promise<T>;
    const startedSession = session;
    const pending = load().then((value) => {
      if (session !== startedSession) throw new Error("The signed-in account changed.");
      if (entry.pending !== pending) return readCached(key, load, 0);
      entry.expires = Date.now() + maxAge;
      setCachedValue(key, value);
      return value;
    }).finally(() => {
      if (entry.pending === pending) entry.pending = undefined;
    });
    entry.pending = pending;
    return pending;
  };
  if (entry.value !== undefined && maxAge > 0) {
    if (entry.expires <= Date.now()) {
      if (!entry.listeners.size) return refresh();
      void refresh().catch(() => {});
    }
    return Promise.resolve(entry.value as T);
  }
  return refresh();
}

export function invalidateCache(): void {
  entries.forEach((entry, key) => {
    entry.expires = 0;
    entry.pending = undefined;
    if (entry.listeners.size && entry.load) {
      void readCached(key, entry.load, 0).catch(() => {});
    }
  });
}

export function clearCache(): void {
  session += 1;
  entries.forEach((entry) => {
    entry.value = undefined;
    entry.expires = 0;
    entry.pending = undefined;
    entry.load = undefined;
    entry.listeners.forEach((listener) => listener());
  });
}
