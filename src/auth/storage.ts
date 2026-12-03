/**
 * Where the refresh token lives between launches: the device keychain/keystore on
 * iOS and Android (expo-secure-store), localStorage on web, where SecureStore
 * does not exist. The access token is never persisted; it lives in memory only.
 */
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY = "bookbinding.refreshToken";

export async function loadRefreshToken(): Promise<string | null> {
  try {
    if (Platform.OS === "web") return globalThis.localStorage?.getItem(KEY) ?? null;
    return await SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}

export async function saveRefreshToken(token: string): Promise<void> {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.setItem(KEY, token);
    else await SecureStore.setItemAsync(KEY, token);
  } catch {
    // Private browsing or a locked keystore: the user simply signs in again next launch.
  }
}

export async function clearRefreshToken(): Promise<void> {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.removeItem(KEY);
    else await SecureStore.deleteItemAsync(KEY);
  } catch {
    // Nothing to clear.
  }
}
