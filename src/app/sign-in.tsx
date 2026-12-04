/**
 * Sign in with Google, Apple, or email and password. Google and Apple hand the app an ID
 * token, the API verifies it and answers with our own session tokens (see
 * src/auth/session.ts). Email sign-in is src/auth/EmailSignIn.tsx.
 *
 * Google needs a client ID per platform (EXPO_PUBLIC_GOOGLE_*_CLIENT_ID); Apple works on
 * iOS only, through the native sheet. The development sign-in appears only when
 * EXPO_PUBLIC_DEV_LOGIN=true and the API has AUTH_DEV_LOGIN=true.
 */
import * as AppleAuthentication from "expo-apple-authentication";
import * as Google from "expo-auth-session/providers/google";
import { useEffect, useRef, useState } from "react";
import { Platform, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { EmailSignIn } from "@/auth/EmailSignIn";
import { Button, Card, Input, Screen, Spinner, Text, useTheme } from "@/ui";

const GOOGLE_CLIENT_IDS = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
};
const googleConfigured = Boolean(
  Platform.select({
    web: GOOGLE_CLIENT_IDS.webClientId,
    ios: GOOGLE_CLIENT_IDS.iosClientId,
    android: GOOGLE_CLIENT_IDS.androidClientId,
    default: undefined,
  }),
);
const DEV_LOGIN = __DEV__ && process.env.EXPO_PUBLIC_DEV_LOGIN === "true";

type Method = "google" | "apple" | "email" | "dev";

export default function SignInScreen() {
  const t = useTheme();
  const { signInWithGoogle, signInWithApple, signInDev } = useAuth();
  // Which sign-in is in flight; its button shows the spinner and the others wait.
  const [busy, setBusy] = useState<Method | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (method: Method, action: () => Promise<unknown>) => {
    setBusy(method);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong, please try again");
      setBusy(null);
    }
    // On success the guard in the root layout swaps this screen out, so no reset is needed.
  };

  return (
    <Screen width="narrow" center keyboard>
      <View style={{ gap: 8, marginBottom: 28 }}>
        <Text variant="eyebrow">Bookbinding</Text>
        <Text variant="display" style={{ fontSize: 40, lineHeight: 44 }}>
          Your shelf, read aloud.
        </Text>
        <Text color="muted">Sign in to build your library, join bookworm groups and play today's trivia.</Text>
      </View>

      <Card padding={24}>
        <View style={{ gap: 12 }}>
          {googleConfigured ? (
            <GoogleButton
              disabled={busy !== null}
              loading={busy === "google"}
              onIdToken={(token) => run("google", () => signInWithGoogle(token))}
              onError={setError}
            />
          ) : (
            <View style={{ gap: 6 }}>
              <Button variant="outline" fullWidth disabled>
                Continue with Google
              </Button>
              <Text variant="bodySm" color="subtle" align="center">
                Add the Google client ID for this platform to enable this.
              </Text>
            </View>
          )}
          {Platform.OS === "ios" ? (
            <AppleButton
              disabled={busy !== null}
              onCredential={(token, name) => run("apple", () => signInWithApple(token, name))}
              onError={setError}
            />
          ) : null}
          {busy === "apple" ? <Spinner label="Signing in with Apple…" style={{ alignSelf: "center" }} /> : null}

          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 4 }}>
            <View style={{ flex: 1, height: t.layout.borderWidth, backgroundColor: t.colors.border.subtle }} />
            <Text variant="eyebrow">or use email</Text>
            <View style={{ flex: 1, height: t.layout.borderWidth, backgroundColor: t.colors.border.subtle }} />
          </View>
          <EmailSignIn disabled={busy !== null && busy !== "email"} onBusyChange={(working) => setBusy(working ? "email" : null)} />
          {DEV_LOGIN ? (
            <DevSignIn disabled={busy !== null} loading={busy === "dev"} onSubmit={(email) => run("dev", () => signInDev(email))} />
          ) : null}
          {error ? (
            <Text variant="bodySm" color={t.colors.danger}>
              {error}
            </Text>
          ) : null}
        </View>
      </Card>

      <Text variant="bodySm" color="subtle" align="center" style={{ marginTop: 16 }}>
        We only use your account to sign you in.
      </Text>
    </Screen>
  );
}

function GoogleButton({
  disabled,
  loading,
  onIdToken,
  onError,
}: {
  disabled: boolean;
  loading: boolean;
  onIdToken: (idToken: string) => void;
  onError: (message: string) => void;
}) {
  // On web the redirect URI is this page: http://<host>:<port>/sign-in. Register exactly that
  // (and the origin) on the Google web client. Native uses com.bettereads.app:/oauthredirect.
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest(GOOGLE_CLIENT_IDS, { path: "sign-in" });
  const handled = useRef<typeof response>(null);

  useEffect(() => {
    if (!response || handled.current === response) return;
    handled.current = response;
    if (response.type === "success" && response.params.id_token) onIdToken(response.params.id_token);
    else if (response.type === "error") onError(response.error?.message ?? "Google sign-in failed");
  }, [response, onIdToken, onError]);

  return (
    <Button variant="outline" fullWidth disabled={disabled || !request} loading={loading} onPress={() => promptAsync()}>
      {loading ? "Signing in…" : "Continue with Google"}
    </Button>
  );
}

function AppleButton({
  disabled,
  onCredential,
  onError,
}: {
  disabled: boolean;
  onCredential: (identityToken: string, name: { firstName?: string | null; lastName?: string | null }) => void;
  onError: (message: string) => void;
}) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    AppleAuthentication.isAvailableAsync().then(setAvailable, () => setAvailable(false));
  }, []);

  if (!available) return null;

  return (
    <AppleAuthentication.AppleAuthenticationButton
      buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
      cornerRadius={22}
      style={{ height: 44, opacity: disabled ? 0.5 : 1 }}
      onPress={async () => {
        if (disabled) return;
        try {
          const credential = await AppleAuthentication.signInAsync({
            requestedScopes: [
              AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
              AppleAuthentication.AppleAuthenticationScope.EMAIL,
            ],
          });
          if (!credential.identityToken) throw new Error("Apple did not return an identity token");
          onCredential(credential.identityToken, {
            firstName: credential.fullName?.givenName,
            lastName: credential.fullName?.familyName,
          });
        } catch (e) {
          if ((e as { code?: string }).code === "ERR_REQUEST_CANCELED") return;
          onError(e instanceof Error ? e.message : "Apple sign-in failed");
        }
      }}
    />
  );
}

function DevSignIn({ disabled, loading, onSubmit }: { disabled: boolean; loading: boolean; onSubmit: (email: string) => void }) {
  const t = useTheme();
  const [email, setEmail] = useState("reader@example.com");
  return (
    <View style={{ gap: 10, marginTop: 8, paddingTop: 16, borderTopWidth: t.layout.borderWidth, borderTopColor: t.colors.border.subtle }}>
      <Text variant="eyebrow">Development only</Text>
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        onSubmitEditing={() => email.trim() && onSubmit(email.trim())}
      />
      <Button variant="ghost" fullWidth disabled={disabled || !email.trim()} loading={loading} onPress={() => onSubmit(email.trim())}>
        {loading ? "Signing in…" : "Continue as test user"}
      </Button>
    </View>
  );
}
