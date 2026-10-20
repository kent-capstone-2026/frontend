import { Stack } from "expo-router";

// Every screen in this group is behind the sign-in guard in the root layout.
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
