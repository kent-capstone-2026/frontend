import { useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Avatar, Badge, Icon, Text, useTheme } from "@/ui";
import type { LibraryItem } from "@/api";
import type { Profile } from "./ProfileContext";

export function ProfileCard({ profile, children, onPhotoPress, books }: { profile: Profile; children?: ReactNode; onPhotoPress?: () => void; books?: LibraryItem[] }) {
  const t = useTheme();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ backgroundColor: t.colors.surface.card, borderRadius: t.radius.lg, overflow: "hidden", boxShadow: t.shadows.sm }}>
      <View style={{ height: 100, backgroundColor: profile.banner }} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: -42, marginBottom: 6 }}>
          {onPhotoPress ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Edit profile photo" onPress={onPhotoPress} onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={{ borderRadius: 44 }}>
              {({ pressed }) => (
                <>
                  <Avatar name={profile.name} src={profile.photo} tone={profile.avatarTone} size={88} style={{ borderWidth: 4, borderColor: t.colors.surface.card }} />
                  <View pointerEvents="none" style={{ position: "absolute", top: 4, left: 4, right: 4, bottom: 4, borderRadius: 40, backgroundColor: "rgba(0,0,0,0.45)", opacity: hovered || focused || pressed ? 1 : 0, alignItems: "center", justifyContent: "center" }}>
                    <Icon name="pencil" size={24} color={t.colors.text.onBrand} />
                  </View>
                </>
              )}
            </Pressable>
          ) : <Avatar name={profile.name} src={profile.photo} tone={profile.avatarTone} size={88} style={{ borderWidth: 4, borderColor: t.colors.surface.card }} />}
          {profile.title ? <Badge tone="ochre" variant="solid" icon="award" style={{ alignSelf: "flex-end" }}>{profile.title}</Badge> : null}
        </View>
        {children ?? (
          <>
            <Text variant="h1">{profile.name}</Text>
            <Text variant="eyebrow" color="muted" style={{ textTransform: "none", letterSpacing: 0, marginTop: 2 }}>{profile.username ? `@${profile.username}` : "Choose a username in Edit"}</Text>
            <Text style={{ marginTop: 14, lineHeight: 23 }}>{profile.bio}</Text>
          </>
        )}
        {!children && books ? (
          <>
            <View style={{ flexDirection: "row", gap: 8, marginTop: 18 }}>
              {[{ count: books.length, label: "books" }, { count: books.filter((book) => book.reading_progress === "done").length, label: "finished" }, { count: books.filter((book) => book.favourite).length, label: "favourites" }].map((stat) => (
                <View key={stat.label} style={{ flex: 1, backgroundColor: t.colors.surface.sunken, padding: 12, borderRadius: t.radius.md }}>
                  <Text variant="h2">{stat.count}</Text>
                  <Text variant="bodySm" color="muted">{stat.label}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </View>
    </View>
  );
}
