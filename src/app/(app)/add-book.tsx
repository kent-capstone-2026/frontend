import { Redirect } from "expo-router";

export default function AddBookScreen() {
  return <Redirect href="/scan?tab=manual" />;
}
