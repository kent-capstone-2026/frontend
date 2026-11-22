import { useRef } from "react";
import { View } from "react-native";
import { useTheme } from "@/ui";

export function ZoomSlider({ value, onChange, disabled }: { value: number; onChange: (value: number) => void; disabled: boolean }) {
  const t = useTheme();
  const track = useRef<View>(null);
  const bounds = useRef({ left: 0, width: 1 });
  const update = (pageX: number) => onChange(1 + Math.max(0, Math.min(1, (pageX - bounds.current.left) / bounds.current.width)) * 3);
  return (
    <View
      ref={track}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Photo zoom"
      accessibilityValue={{ min: 100, max: 400, now: Math.round(value * 100) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => { if (!disabled) onChange(Math.max(1, Math.min(4, value + (event.nativeEvent.actionName === "increment" ? 0.25 : -0.25)))); }}
      onStartShouldSetResponder={() => !disabled}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        const pageX = event.nativeEvent.pageX;
        track.current?.measureInWindow((left, _top, width) => { bounds.current = { left, width }; update(pageX); });
      }}
      onResponderMove={(event) => update(event.nativeEvent.pageX)}
      style={{ height: 44, justifyContent: "center", marginHorizontal: 12 }}
    >
      <View pointerEvents="none" style={{ height: 4, backgroundColor: t.colors.border.default, borderRadius: 2 }}>
        <View style={{ height: 4, width: `${(value - 1) / 3 * 100}%`, backgroundColor: t.palette.moss[600] }} />
        <View style={{ position: "absolute", top: -10, left: `${(value - 1) / 3 * 100}%`, marginLeft: -12, width: 24, height: 24, borderRadius: 12, backgroundColor: t.palette.moss[600] }} />
      </View>
    </View>
  );
}
