import { Redirect } from "expo-router";

// Signed-in users land on their library; the UI kit gallery stays reachable at /ui-kit.
export default function Index() {
  return <Redirect href="/library" />;
}
