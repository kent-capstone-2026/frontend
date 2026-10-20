/**
 * Motion tokens — ported from design-system/tokens/motion.css.
 * UI uses `easeOut` at 160–240ms; rewards (ticks, switches, scores) use `spring` with slight overshoot;
 * the scan sweep uses `easeInOut`. No long page transitions — fades plus small 8px rises for entering content.
 */
import { Easing } from 'react-native';

export const duration = {
  instant: 90,
  fast: 160,
  base: 240,
  slow: 420,
  page: 520,
} as const;

/** Cubic-bezier control points (for Reanimated / web transitions). */
export const bezier = {
  easeOut: [0.2, 0.7, 0.2, 1],
  easeInOut: [0.6, 0, 0.3, 1],
  spring: [0.34, 1.56, 0.64, 1],
} as const;

/** Ready-made `Easing` functions for the Animated API. */
export const easing = {
  easeOut: Easing.bezier(...bezier.easeOut),
  easeInOut: Easing.bezier(...bezier.easeInOut),
  spring: Easing.bezier(...bezier.spring),
} as const;

/** Entering content: fade + 8px rise. */
export const enterRise = 8;
