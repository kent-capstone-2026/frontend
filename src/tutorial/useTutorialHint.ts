import * as SecureStore from "expo-secure-store";
import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";

import { useAuth } from "@/auth/AuthContext";

const completedThisSession = new Set<string>();

export function useTutorialHint(id: string, eligible: boolean) {
  const { state } = useAuth();
  const key = `bookbinding.tutorial.${state.status === "signedIn" ? state.user.id : "guest"}.${id}`;
  const [completion, setCompletion] = useState<{ key: string; done: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      let done = completedThisSession.has(key);
      try {
        const saved = Platform.OS === "web" ? globalThis.localStorage?.getItem(key) : await SecureStore.getItemAsync(key);
        done = done || saved === "done";
      } catch {
        // Keep the hint dismissed for this session when device storage is unavailable.
      }
      if (!cancelled) setCompletion({ key, done });
    }
    void load();
    return () => { cancelled = true; };
  }, [key]);

  const complete = useCallback(() => {
    completedThisSession.add(key);
    setCompletion({ key, done: true });
    async function save() {
      try {
        if (Platform.OS === "web") globalThis.localStorage?.setItem(key, "done");
        else await SecureStore.setItemAsync(key, "done");
      } catch {
        // The in-memory completion still prevents repeat hints during this session.
      }
    }
    void save();
  }, [key]);

  return { visible: eligible && completion?.key === key && !completion.done, complete };
}
