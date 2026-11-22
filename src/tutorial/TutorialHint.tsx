import { useEffect, useState } from "react";
import { Animated, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Text, useTheme } from "@/ui";

export function TutorialHint({ text }: { text: string }) {
  const t = useTheme();
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const fade = Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true });
    fade.start();
    return () => fade.stop();
  }, [opacity]);

  return (
    <Animated.View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: "absolute", top: 0, right: 12, bottom: 0, left: 12, opacity, borderRadius: t.radius.sm, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
        <Svg width={96} height={36} viewBox="0 0 96 36">
          <Path d="M92 18H4M20 3L4 18L20 33" stroke={t.colors.text.onBrand} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
        <Text variant="h1" color={t.colors.text.onBrand} style={{ fontSize: 38, lineHeight: 46 }}>{text}</Text>
      </View>
    </Animated.View>
  );
}
