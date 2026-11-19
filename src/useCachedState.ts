import { useCallback, useSyncExternalStore, type SetStateAction } from "react";
import { cachedValue, setCachedValue, subscribeCache } from "./cache";

export function useCachedState<T>(key: string, initial: T) {
  const subscribe = useCallback((listener: () => void) => subscribeCache(key, listener), [key]);
  const snapshot = useCallback(() => {
    const cached = cachedValue<T>(key);
    return cached === undefined ? initial : cached;
  }, [key, initial]);
  const value = useSyncExternalStore(subscribe, snapshot, snapshot);
  const setValue = useCallback((next: SetStateAction<T>) => {
    const cached = cachedValue<T>(key);
    const current = cached === undefined ? initial : cached;
    setCachedValue(key, typeof next === "function" ? (next as (value: T) => T)(current) : next);
  }, [key, initial]);
  return [value, setValue] as const;
}
