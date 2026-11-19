import { Stack, usePathname, useRouter } from "expo-router";
import { Alert, View } from "react-native";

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
} as const;

export default function AppLayout() {
  const pathname = usePathname();
  const router = useRouter();
  const active = navigationPages[pathname as keyof typeof navigationPages];

  return (
    <ProfileProvider>
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }} />
        {active ? (
          <BottomNavigation
            active={active}
            onHome={() => router.navigate("/")}
            onLibrary={() => router.navigate("/library")}
            onScan={() => router.navigate("/scan?tab=s")}
            onCommunity={() => router.navigate("/community")}
            onGames={() => Alert.alert("Games", "Reading games are coming soon.")}
          />
        ) : null}
      </View>
    </ProfileProvider>
  );
}
