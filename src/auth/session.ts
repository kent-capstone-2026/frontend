/**
 * The app's session with the API: an in-memory access token plus a stored refresh
 * token. `request()` in src/api.ts asks this module for the bearer token and calls
 * `refreshSession()` when the API answers 401.
 */
import { clearCache } from "@/cache";
import * as Device from "expo-device";
import { Platform } from "react-native";

import { clearRefreshToken, loadRefreshToken, saveRefreshToken } from "./storage";

// Set EXPO_PUBLIC_API_URL to point the app at a deployed backend.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000";

export type User = {
  id: number;
  email: string;
  email_verified: boolean;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
};

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  expires_in: number;
  user: User;
};

/** A sign-in code was emailed; hold this until the user types the code. */
export type EmailChallenge = {
  challenge_id: string;
  email: string;
  /** Seconds until the code expires */
  expires_in: number;
  /** Seconds before another code may be requested */
  resend_after: number;
  /** "email" when it was sent; "log" when the API only printed it (no SMTP configured) */
  delivery: "email" | "log";
};

let userId: number | null = null;
let accessToken: string | null = null;
let refreshing: Promise<User | null> | null = null;
const signedOutListeners = new Set<() => void>();

export function getAccessToken(): string | null {
  return accessToken;
}

/** Called when the session can no longer be continued (refresh failed, logout). */
export function onSignedOut(listener: () => void): () => void {
  signedOutListeners.add(listener);
  return () => signedOutListeners.delete(listener);
}

export function deviceLabel(): string {
  return Device.modelName ?? (Platform.OS === "web" ? "web" : Platform.OS);
}

async function adopt(tokens: TokenResponse): Promise<User> {
  if (userId !== tokens.user.id) clearCache();
  userId = tokens.user.id;
  accessToken = tokens.access_token;
  await saveRefreshToken(tokens.refresh_token);
  return tokens.user;
}

async function forget(): Promise<void> {
  userId = null;
  clearCache();
  accessToken = null;
  await clearRefreshToken();
  signedOutListeners.forEach((listener) => listener());
}

export class AuthRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/** The API's error detail as one readable sentence (validation errors come as a list). */
function messageFrom(detail: unknown, fallback: string): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const parts = detail.map((d) => (d && typeof d.msg === "string" ? d.msg.replace(/^Value error, /, "") : "")).filter(Boolean);
    if (parts.length) return parts.join(". ");
  }
  return fallback;
}

/** POST JSON to an /auth route without a session; throws AuthRequestError on any non-2xx. */
async function postAuth<T>(path: string, body: Record<string, unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthRequestError("Can't reach the server. Check your connection and try again.", 0);
  }
  if (!response.ok) {
    const detail = await response.json().then((j) => j.detail).catch(() => null);
    throw new AuthRequestError(messageFrom(detail, "Sign-in failed, please try again"), response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

/** Sign in with a provider token or the dev endpoint; the response becomes the session. */
export async function signIn(provider: "google" | "apple" | "dev", body: Record<string, unknown>): Promise<User> {
  return adopt(await postAuth<TokenResponse>(`/auth/${provider}`, { ...body, device_label: deviceLabel() }));
}

// --- Email + password (first factor) and the emailed code (second factor) ---------------

export function startEmailSignUp(body: { email: string; password: string; first_name?: string; last_name?: string }): Promise<EmailChallenge> {
  return postAuth<EmailChallenge>("/auth/email/signup", body);
}

export function startEmailSignIn(body: { email: string; password: string }): Promise<EmailChallenge> {
  return postAuth<EmailChallenge>("/auth/email/login", body);
}

export function resendEmailCode(challengeId: string): Promise<EmailChallenge> {
  return postAuth<EmailChallenge>("/auth/email/resend", { challenge_id: challengeId });
}

/** Starts a password reset. The API answers the same way whether or not the email has an account. */
export function forgotPassword(email: string): Promise<EmailChallenge> {
  return postAuth<EmailChallenge>("/auth/email/forgot", { email });
}

/** Sets a new password with the emailed reset code. Ends every existing session of that user. */
export async function resetPassword(challengeId: string, code: string, newPassword: string): Promise<void> {
  await postAuth<void>("/auth/email/reset", { challenge_id: challengeId, code, new_password: newPassword });
}

export async function verifyEmailCode(challengeId: string, code: string): Promise<User> {
  return adopt(await postAuth<TokenResponse>("/auth/email/verify", { challenge_id: challengeId, code, device_label: deviceLabel() }));
}

/**
 * Exchange the stored refresh token for a new pair. Resolves to the user, or null when
 * there is no usable session (nothing stored, or the API rejected it).
 * Concurrent callers share one in-flight refresh so a token is never rotated twice.
 */
export function refreshSession(): Promise<User | null> {
  if (!refreshing) {
    refreshing = doRefresh().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

async function doRefresh(): Promise<User | null> {
  const stored = await loadRefreshToken();
  if (!stored) {
    accessToken = null;
    return null;
  }
  let response: Response;
  try {
    response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: stored }),
    });
  } catch {
    // Offline: keep the stored token and try again later.
    return null;
  }
  if (!response.ok) {
    await forget();
    return null;
  }
  return adopt(await response.json());
}

/** End the session on the server and locally. Never throws. */
export async function endSession(): Promise<void> {
  const stored = await loadRefreshToken();
  if (stored) {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: stored }),
    }).catch(() => undefined);
  }
  await forget();
}
