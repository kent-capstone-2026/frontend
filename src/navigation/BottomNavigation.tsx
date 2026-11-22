import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, Text, useTheme } from "@/ui";

export function BottomNavigation({
  active,
  onHome,
  onLibrary,
  onScan,
  onCommunity,
  onGames,
}: {
  active: "home" | "library" | "community" | "scan" | "games";
  onHome: () => void;
  onLibrary: () => void;
  onScan: () => void;
  onCommunity: () => void;
  onGames: () => void;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const inactive = t.palette.bark[400];
  const activeColor = t.palette.moss[700];
  const items = [
    { label: "Home", active: active === "home", icon: "house", onPress: onHome },
    { label: "Library", active: active === "library", icon: "library", onPress: onLibrary },
  ];

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-around",
        paddingTop: 5,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingLeft: insets.left,
        paddingRight: insets.right,
        borderTopWidth: 1,
        borderTopColor: t.colors.border.subtle,
        backgroundColor: t.colors.surface.page,
      }}
    >
      {items.map((item) => (
        <Pressable key={item.label} accessibilityRole="button" accessibilityState={{ selected: item.active }} onPress={item.onPress} style={{ flex: 1, alignItems: "center", gap: 3, paddingVertical: 5 }}>
          <Icon name={item.icon} size={23} color={item.active ? activeColor : inactive} />
          <Text variant="bodySm" color={item.active ? "link" : "subtle"} style={{ fontSize: 11 }}>{item.label}</Text>
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" accessibilityLabel="Scan books" accessibilityState={{ selected: active === "scan" }} onPress={onScan} style={{ flex: 1, alignItems: "center" }}>
        <View style={{ width: 58, height: 58, alignItems: "center", justifyContent: "center", marginTop: -19, backgroundColor: t.palette.moss[600], ...t.cornerRadius.leaf, boxShadow: t.stamps.moss }}>
          <Icon name="scan-line" size={25} color={t.colors.text.onBrand} />
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: active === "community" }} onPress={onCommunity} style={{ flex: 1, alignItems: "center", gap: 3, paddingVertical: 5 }}>
        <Icon name="users" size={23} color={active === "community" ? activeColor : inactive} />
        <Text variant="bodySm" color={active === "community" ? "link" : "subtle"} style={{ fontSize: 11 }}>Community</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: active === "games" }} onPress={onGames} style={{ flex: 1, alignItems: "center", gap: 3, paddingVertical: 5 }}>
        <Icon name="brain" size={23} color={active === "games" ? activeColor : inactive} />
        <Text variant="bodySm" color={active === "games" ? "link" : "subtle"} style={{ fontSize: 11 }}>Games</Text>
      </Pressable>
    </View>
  );
}
