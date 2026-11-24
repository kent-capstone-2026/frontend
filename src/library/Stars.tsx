/**
 * Five stars: a rating to read, or one to set when `onChange` is passed. Tapping the star
 * that is already the value takes the rating back (onChange(0)).
 */
import { Pressable, View } from "react-native";

import { Icon, useTheme } from "@/ui";

export function Stars({ value, size = 14, onChange }: { value: number; size?: number; onChange?: (value: number) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: onChange ? 6 : 2 }} accessibilityLabel={`${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const icon = <Icon name="star" size={size} color={star <= value ? t.palette.ochre[400] : t.colors.border.default} />;
        return onChange ? (
          <Pressable key={star} accessibilityRole="button" accessibilityLabel={`${star} star${star > 1 ? "s" : ""}`} onPress={() => onChange(star === value ? 0 : star)} hitSlop={4}>
            {icon}
          </Pressable>
        ) : (
          <View key={star}>{icon}</View>
        );
      })}
    </View>
  );
}
