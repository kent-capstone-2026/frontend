import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import "../global.css";

import { AuthProvider, useAuth } from "@/auth/AuthContext";
import { Screen, Spinner } from "@/ui";
import { useBookbindingFonts } from "@/ui/fonts";

// Hold the splash screen until the brand fonts are ready and the stored session has
// been checked, so nothing flashes in a system font or on the wrong screen.
SplashScreen.preventAutoHideAsync();
// On web, Google sign-in returns in a popup; this hands its result to the opener window and
// closes it. It runs here, before routing, so the token in the URL is read before any redirect.
WebBrowser.maybeCompleteAuthSession();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useBookbindingFonts();
  return (
    <AuthProvider>
      <RootNavigator fontsReady={fontsLoaded || !!fontError} />
    </AuthProvider>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { state } = useAuth();
  const ready = fontsReady && state.status !== "loading";

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Behind the native splash screen; visible on web while the session is resumed.
  if (!ready) {
    return (
      <Screen center scroll={false}>
        <Spinner size="lg" style={{ alignSelf: "center" }} accessibilityLabel="Loading Bookbinding" />
      </Screen>
    );
  }

  const signedIn = state.status === "signedIn";
  // Everything under (app) needs a session; signed-in users never see the sign-in screen.
  // Expo Router sends anyone hitting a guarded route to the first available one instead.
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
