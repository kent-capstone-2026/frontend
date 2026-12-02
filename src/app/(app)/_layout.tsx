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

// The pages the bottom navigation switches between. They sit side by side, not one inside
// another, so they cross-fade; every other page is opened from somewhere and slides in over it.
const tabScreens = ["index", "library", "scan/index", "community", "games"];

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
          <Stack screenOptions={{ headerShown: false }}>
            {tabScreens.map((name) => (
              <Stack.Screen key={name} name={name} options={{ animation: "fade", animationDuration: 200 }} />
            ))}
          </Stack>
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
