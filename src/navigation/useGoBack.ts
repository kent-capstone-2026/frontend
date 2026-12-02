import { useRouter, type Href } from "expo-router";
import { useCallback } from "react";
import { Platform } from "react-native";

/** Whether the browser has an earlier page of this app to return to in this tab. */
function browserCanGoBack(): boolean {
  if (Platform.OS !== "web") return false;
  // The Navigation API only counts this site's pages, so going back can't leave the app.
  // Browsers without it use the fallback page.
  const navigation = (window as { navigation?: { currentEntry?: { index: number } | null } }).navigation;
  return (navigation?.currentEntry?.index ?? 0) > 0;
}

/**
 * A back button for pages that can be opened from anywhere, such as a book page: it returns to
 * wherever the reader came from. After a reload on the web the app has forgotten its own
 * history but the browser hasn't, so the browser's is used then. `fallback` is only for a page
 * opened with nothing before it, such as from a shared link.
 */
export function useGoBack(fallback: Href = "/") {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else if (browserCanGoBack()) window.history.back();
    else router.replace(fallback);
  }, [router, fallback]);
}
