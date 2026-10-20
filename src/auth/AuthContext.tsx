/**
 * Who is signed in. Wrap the app once in <AuthProvider>; read it anywhere with useAuth().
 * On launch it resumes the stored session (refresh token → fresh access token), so the
 * status is "loading" until that round trip finishes.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  endSession,
  forgotPassword,
  onSignedOut,
  refreshSession,
  resendEmailCode,
  resetPassword,
  signIn,
  startEmailSignIn,
  startEmailSignUp,
  verifyEmailCode,
  type EmailChallenge,
  type User,
} from "./session";

export type AuthState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; user: User };

type AuthContextValue = {
  state: AuthState;
  signInWithGoogle: (idToken: string) => Promise<User>;
  signInWithApple: (identityToken: string, name?: { firstName?: string | null; lastName?: string | null }) => Promise<User>;
  /** Email + password: both start a challenge; `verifyEmailCode` finishes it with the emailed code. */
  startEmailSignUp: (body: { email: string; password: string; first_name?: string; last_name?: string }) => Promise<EmailChallenge>;
  startEmailSignIn: (body: { email: string; password: string }) => Promise<EmailChallenge>;
  resendEmailCode: (challengeId: string) => Promise<EmailChallenge>;
  verifyEmailCode: (challengeId: string, code: string) => Promise<User>;
  /** Password reset: a code is emailed, then the new password is set with it. */
  forgotPassword: (email: string) => Promise<EmailChallenge>;
  resetPassword: (challengeId: string, code: string, newPassword: string) => Promise<void>;
  /** Local development only; the API refuses it unless AUTH_DEV_LOGIN is on. */
  signInDev: (email: string) => Promise<User>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    refreshSession().then((user) => {
      if (!cancelled) setState(user ? { status: "signedIn", user } : { status: "signedOut" });
    });
    const unsubscribe = onSignedOut(() => setState({ status: "signedOut" }));
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const adopt = useCallback((user: User) => {
    setState({ status: "signedIn", user });
    return user;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      state,
      signInWithGoogle: (idToken) => signIn("google", { id_token: idToken }).then(adopt),
      signInWithApple: (identityToken, name) =>
        signIn("apple", {
          identity_token: identityToken,
          first_name: name?.firstName ?? null,
          last_name: name?.lastName ?? null,
        }).then(adopt),
      startEmailSignUp,
      startEmailSignIn,
      resendEmailCode,
      verifyEmailCode: (challengeId, code) => verifyEmailCode(challengeId, code).then(adopt),
      forgotPassword,
      resetPassword,
      signInDev: (email) => signIn("dev", { email }).then(adopt),
      signOut: async () => {
        await endSession();
        setState({ status: "signedOut" });
      },
    }),
    [state, adopt],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
