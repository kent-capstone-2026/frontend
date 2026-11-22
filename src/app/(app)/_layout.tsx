import { Stack, usePathname, useRouter } from "expo-router";
import { View } from "react-native";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import { ProfileProvider } from "@/profile/ProfileContext";
import { BottomNavigation } from "@/navigation/BottomNavigation";

// Detail and form pages stay full screen unless explicitly listed here.
const navigationPages = {
  "/": "home",
  "/profile": "home",
  "/profile/edit": "home",
  "/library": "library",
  "/community": "community",
  "/scan": "scan",
  "/audible": "library",
  "/games": "games",
} as const;

export default function AppLayout() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const active = navigationPages[pathname as keyof typeof navigationPages];

  return (
    <ProfileProvider>
      <View style={{ flex: 1 }}>
        {/* The bottom navigation pads for the home indicator itself, so screens above it
            must not pad for it again. */}
        <SafeAreaInsetsContext.Provider value={active ? { ...insets, bottom: 0 } : insets}>
          <Stack screenOptions={{ headerShown: false }} />
        </SafeAreaInsetsContext.Provider>
        {active ? (
          <BottomNavigation
            active={active}
            onHome={() => router.navigate("/")}
            onLibrary={() => router.navigate("/library")}
            onScan={() => router.navigate("/scan?tab=s")}
            onCommunity={() => router.navigate("/community")}
            onGames={() => router.navigate("/games")}
          />
        ) : null}
      </View>
    </ProfileProvider>
  );
}
