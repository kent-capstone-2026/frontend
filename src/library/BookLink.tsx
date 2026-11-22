import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Pressable } from "react-native";

/** Opens a book page, by ISBN or by Open Library work id ("OL893414W"). */
export function BookLink({ isbn, workId, title, children }: { isbn?: string; workId?: string; title: string; children: ReactNode }) {
  const id = workId ?? (isbn ? `isbn-${isbn}` : null);
  if (!id) return <>{children}</>;
  return (
    <Link href={{ pathname: "/book/[id]", params: { id } }} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={`Open ${title}`} style={{ flexShrink: 1 }}>{children}</Pressable>
    </Link>
  );
}
