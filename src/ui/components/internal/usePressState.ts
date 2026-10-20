/**
 * Tracks hover (web/pointer) and press state for Pressable-based components so they can
 * implement the design's hover (lighten / paper fill) and press (stamp sinks 3px) rules.
 * Spread `handlers` onto the Pressable; pass `disabled` so a disabled control never reacts.
 */
import { useMemo, useState } from 'react';

export function usePressState(disabled?: boolean) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const handlers = useMemo(
    () => ({
      onHoverIn: () => setHovered(true),
      onHoverOut: () => {
        setHovered(false);
        setPressed(false);
      },
      onPressIn: () => setPressed(true),
      onPressOut: () => setPressed(false),
    }),
    [],
  );
  return { hovered: hovered && !disabled, pressed: pressed && !disabled, handlers };
}
