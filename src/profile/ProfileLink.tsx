/**
 * Wraps a reader's name or picture so tapping it opens their profile (yours opens /profile).
 * `onOpen` runs first, e.g. to close the sheet the link sits in.
 */
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, type StyleProp, type ViewStyle } from "react-native";

import type { Reader } from "@/api";

/** Opens a reader's profile; for names inside a line of text, where a Pressable can't go. */
export function useOpenProfile() {
  const router = useRouter();
  return (reader: Pick<Reader, "id">, own?: boolean) => router.push(own ? "/profile" : { pathname: "/profile/[id]", params: { id: reader.id } });
}

export function ProfileLink({ reader, own, onOpen, style, children }: { reader: Pick<Reader, "id" | "name">; own?: boolean; onOpen?: () => void; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const open = useOpenProfile();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={own ? "Open your profile" : `Open ${reader.name}'s profile`}
      onPress={() => {
        onOpen?.();
        open(reader, own);
      }}
      style={style}
    >
      {children}
    </Pressable>
  );
}
