import { Redirect } from "expo-router";

// Signed-in users land on the UI kit for now; the book lookup form lives at /books.
export default function Index() {
  return <Redirect href="/ui-kit" />;
}
