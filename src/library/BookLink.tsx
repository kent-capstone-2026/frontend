import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Pressable } from "react-native";

export function BookLink({ isbn, title, children }: { isbn: string; title: string; children: ReactNode }) {
  return (
    <Link href={{ pathname: "/book/[id]", params: { id: `isbn-${isbn}` } }} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={`Open ${title}`} style={{ flexShrink: 1 }}>{children}</Pressable>
    </Link>
  );
}
